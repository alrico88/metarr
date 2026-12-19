const ONE_MINUTE_IN_SECONDS = 60;

export default defineCachedEventHandler(
  (event) => {
    const icao = validateIcao(getRouterParam(event, "icao"));

    return getMetar(icao);
  },
  {
    name: "airport-metar",
    swr: false,
    getKey: event => validateIcao(getRouterParam(event, "icao")),
    maxAge: ONE_MINUTE_IN_SECONDS,
  },
);
