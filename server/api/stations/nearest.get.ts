import * as v from "valibot";

const nearestSchema = v.object({
  latitude: v.pipe(finiteQueryNumber, v.minValue(-90), v.maxValue(90)),
  longitude: v.pipe(finiteQueryNumber, v.minValue(-180), v.maxValue(180)),
  amount: v.pipe(finiteQueryNumber, v.minValue(10), v.maxValue(30)),
});

export default defineEventHandler(async (event) => {
  const result = v.safeParse(nearestSchema, getQuery(event));
  if (!result.success) {
    throw createError({ statusCode: 400, message: "Invalid nearest station query" });
  }
  return getNearestStations(result.output.latitude, result.output.longitude, result.output.amount);
});
