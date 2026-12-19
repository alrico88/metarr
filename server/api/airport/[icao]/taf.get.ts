const TEN_MINUTES_IN_SECONDS = 600;

export default defineCachedEventHandler(
  async (event) => {
    const icao = validateIcao(getRouterParam(event, "icao"));

    return { raw: await getTaf(icao) };
  },
  {
    name: "airport-taf",
    swr: false,
    getKey: event => validateIcao(getRouterParam(event, "icao")),
    maxAge: TEN_MINUTES_IN_SECONDS,
  },
);
