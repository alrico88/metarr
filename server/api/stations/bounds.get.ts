import * as v from "valibot";

const boundsSchema = v.object({
  west: v.pipe(finiteQueryNumber, v.minValue(-180), v.maxValue(180)),
  south: v.pipe(finiteQueryNumber, v.minValue(-90), v.maxValue(90)),
  east: v.pipe(finiteQueryNumber, v.minValue(-180), v.maxValue(180)),
  north: v.pipe(finiteQueryNumber, v.minValue(-90), v.maxValue(90)),
});

export default defineEventHandler(async (event) => {
  const result = v.safeParse(boundsSchema, getQuery(event));
  if (!result.success) {
    throw createError({ statusCode: 400, message: "Invalid bounds" });
  }
  return getStationsInBounds(result.output.west, result.output.south, result.output.east, result.output.north);
});
