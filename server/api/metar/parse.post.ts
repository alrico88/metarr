import * as v from "valibot";
import { parseMetarString } from "~/server/utils/metar";

const bodySchema = v.object({ metar: v.pipe(v.string(), v.nonEmpty()) });

export default defineEventHandler(async (event) => {
  const result = v.safeParse(bodySchema, await readBody(event));
  if (!result.success) {
    throw createError({ statusCode: 400, message: "Invalid METAR body" });
  }
  return parseMetarString(result.output.metar);
});
