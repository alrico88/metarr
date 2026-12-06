import type { SitemapUrlInput } from "#sitemap/types";
import { getAvailableIcaos } from "~/server/utils/metar";

// Every station with a current METAR gets a METAR page and an airport page.
export default defineSitemapEventHandler(async () => {
  const icaos = await getAvailableIcaos();

  return icaos.flatMap(icao => [
    { loc: `/metar/${icao}` },
    { loc: `/airport/${icao}` },
  ] satisfies SitemapUrlInput[]);
});
