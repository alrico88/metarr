const ONE_DAY_IN_SECONDS = 86400;

export default defineCachedEventHandler(
  (event) => {
    const icao = validateIcao(getRouterParam(event, "icao"));

    return getAirportData(icao);
  },
  {
    name: "airport-data",
    swr: false,
    getKey: event => validateIcao(getRouterParam(event, "icao")),
    maxAge: ONE_DAY_IN_SECONDS,
  },
);
