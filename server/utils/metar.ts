import { metarParser } from "aewx-metar-parser";
import is from "@sindresorhus/is";
import CheapRuler from "cheap-ruler";
import { identity, orderBy } from "es-toolkit";
import { filterAndMap } from "array-fm";
import papa from "papaparse";

const storage = useStorage("metarr");

const cacheKey = "all-metars-v2";

const ONE_WEEK_IN_SECONDS = 604800;
const L1_TTL_MS = 45_000;
let l1Data: MetarStoreData[] | undefined;
let l1Expires = 0;
let inFlight: Promise<MetarStoreData[]> | undefined;

export function parseMetarString(metar: string): IMetar {
  return metarParser(metar);
}

interface MetarStoreData {
  station_id: string;
  raw_text: string;
  latitude: number;
  longitude: number;
  flight_category: string;
  wind_kt?: number;
  visibility_mi?: number;
  wx?: string;
  temp_c?: number;
  wind_dir_degrees?: number;
}

function parseFiniteNumber(value: unknown): number | undefined {
  if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) {
    return undefined;
  }

  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

async function fetchAndStoreMetarData() {
  const csv = await $fetch<string>(
    "https://aviationweather.gov/data/cache/metars.cache.csv",
    {
      responseType: "text",
      timeout: 10_000,
    },
  );

  const parsed = papa.parse<Record<string, unknown> & MetarStoreData>(csv, {
    header: true,
    skipEmptyLines: true,
  });

  const data = parsed.data.flatMap((d) => {
    const latitude = parseFiniteNumber(d.latitude);
    const longitude = parseFiniteNumber(d.longitude);

    if (!is.nonEmptyStringAndNotWhitespace(d.station_id) || latitude === undefined || longitude === undefined) {
      return [];
    }

    return [{
      station_id: d.station_id,
      raw_text: d.raw_text,
      latitude,
      longitude,
      flight_category: d.flight_category,
      // Gusts count: the filter is about the strongest wind seen.
      wind_kt: Math.max(parseFiniteNumber(d.wind_speed_kt) ?? 0, parseFiniteNumber(d.wind_gust_kt) ?? 0),
      visibility_mi: parseFloat(String(d.visibility_statute_mi)),
      wx: String(d.wx_string ?? ""),
      temp_c: parseFiniteNumber(d.temp_c),
      wind_dir_degrees: parseFiniteNumber(d.wind_dir_degrees),
    }];
  });

  await storage.setItem(cacheKey, data, {
    ttl: 5 * 60,
  });

  l1Data = data;
  l1Expires = Date.now() + L1_TTL_MS;
  return data;
}

export async function getAllMetarData() {
  if (l1Data && Date.now() < l1Expires) return l1Data;
  if (inFlight) return inFlight;
  inFlight = (async () => {
    try {
      const stored = await storage.getItem<MetarStoreData[]>(cacheKey);
      if (stored?.length) {
        l1Data = stored;
        l1Expires = Date.now() + L1_TTL_MS;
        return stored;
      }
      return await fetchAndStoreMetarData();
    } catch (error) {
      if (l1Data?.length) return l1Data;
      const stored = await storage.getItem<MetarStoreData[]>(cacheKey).catch(() => undefined);
      if (stored?.length) return stored;
      throw error;
    } finally { inFlight = undefined; }
  })();
  return inFlight;
}

export async function getMetar(icao: string): Promise<IMetar> {
  const data = await getAllMetarData();

  const icaoData = data.find(d => d.station_id === icao.toUpperCase());

  if (!icaoData) {
    throw createError({
      statusCode: 404,
      message: `METAR not found for ${icao}`,
    });
  }

  return parseMetarString(icaoData.raw_text);
}

async function getStationNames(icaos: string[]): Promise<Record<string, string>> {
  const names: Record<string, string> = {};
  const missing: string[] = [];
  await Promise.all(icaos.map(async (icao) => {
    const name = await storage.getItem<string>(`station-name:${icao}`);
    if (name) names[icao] = name;
    else missing.push(icao);
  }));
  if (missing.length) {
    try {
      const stations = await $fetch<StationInfo[]>("https://aviationweather.gov/api/data/stationinfo", {
        timeout: 10_000,
        query: { ids: missing.join(","), format: "json" },
      });

      if (Array.isArray(stations)) {
        await Promise.all(stations.map(async (station) => {
          names[station.icaoId] = station.site;
          await storage.setItem(`station-name:${station.icaoId}`, station.site, { ttl: ONE_WEEK_IN_SECONDS });
        }));
      }
    } catch {
      // Fall back to station IDs when stationinfo is unavailable.
    }
  }
  return names;
}

export async function getNearestStations(
  latitude: number,
  longitude: number,
  amount: number,
): Promise<NearestAirport[]> {
  const data = await getAllMetarData();

  const ruler = new CheapRuler(latitude, "nauticalmiles");

  const withDistance = data.map(d => ({
    ...d,
    nautical_miles: ruler.distance(
      [longitude, latitude],
      [d.longitude, d.latitude],
    ),
  }));

  const nearest = orderBy(withDistance, ["nautical_miles"], ["asc"]).slice(
    0,
    amount,
  );

  const names = await getStationNames(nearest.map(d => d.station_id));

  return nearest.map(d => ({
    station: {
      latitude: d.latitude,
      longitude: d.longitude,
      name: names[d.station_id] ?? d.station_id,
      icao: d.station_id,
    },
    nautical_miles: d.nautical_miles,
    metar: d.raw_text,
    flight_category: d.flight_category,
  }));
}

export async function getStationsInBounds(
  west: number,
  south: number,
  east: number,
  north: number,
): Promise<MapStation[]> {
  const data = await getAllMetarData();

  // A box that crosses the antimeridian arrives with west > east.
  const inLongitude = (lon: number) =>
    west <= east ? lon >= west && lon <= east : lon >= west || lon <= east;

  return filterAndMap(
    data,
    d =>
      d.latitude >= south
      && d.latitude <= north
      && inLongitude(d.longitude),
    d => ({
      icao: d.station_id,
      latitude: d.latitude,
      longitude: d.longitude,
      flight_category: d.flight_category,
      metar: d.raw_text,
      wind_kt: d.wind_kt,
      visibility_mi: d.visibility_mi,
      wx: d.wx,
    }),
  );
}

export async function getAvailableIcaos() {
  const data = await getAllMetarData();

  return orderBy(
    filterAndMap(
      data,
      d => is.nonEmptyStringAndNotWhitespace(d?.station_id),
      d => d.station_id,
    ),
    [identity],
    ["asc"],
  );
}

export async function getTaf(icao: string): Promise<string> {
  const taf = await $fetch<string>("https://aviationweather.gov/api/data/taf", {
    timeout: 10_000,
    query: {
      ids: icao.toUpperCase(),
      format: "raw",
    },
    responseType: "text",
  });

  if (is.emptyStringOrWhitespace(taf)) {
    throw createError({
      statusCode: 404,
      message: `TAF not found for ${icao}`,
    });
  }

  return taf.trim();
}
