import * as v from "valibot";

const idsSchema = v.pipe(v.string(), v.check(value => value.length > 0, "Required"), v.transform(value => value.split(",")), v.array(icaoSchema), v.check(ids => ids.length <= 50, "Too many IDs"), v.transform(ids => [...new Set(ids)]));

export default defineEventHandler(async (event) => {
  const result = v.safeParse(idsSchema, getQuery(event).ids);
  if (!result.success) throw createError({ statusCode: 400, message: "Invalid station IDs" });
  const data = await getAllMetarData();
  const byId = new Map(data.map(row => [row.station_id, row]));
  return result.output.flatMap((icao) => {
    const row = byId.get(icao);
    return row ? [{ icao, flight_category: row.flight_category, wind_kt: row.wind_kt, wind_dir_degrees: row.wind_dir_degrees, temp_c: row.temp_c }] : [];
  });
});
