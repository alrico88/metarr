const TWO_MINUTES_IN_SECONDS = 120;

export default defineCachedEventHandler(
  (event) => {
    const icao = validateIcao(getRouterParam(event, "icao"));

    return getAtis(icao);
  },
  {
    name: "airport-atis",
    swr: false,
    getKey: event => validateIcao(getRouterParam(event, "icao")),
    maxAge: TWO_MINUTES_IN_SECONDS,
  },
);
