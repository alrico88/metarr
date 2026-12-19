import * as v from "valibot";

export const icaoSchema = v.pipe(
  v.string(),
  v.regex(/^[A-Za-z0-9]{3,4}$/),
  v.transform(value => value.toUpperCase()),
);

export const finiteQueryNumber = v.pipe(
  v.union([v.string(), v.number()]),
  v.check(value => !(typeof value === "string" && value.trim() === ""), "Expected a number"),
  v.transform(Number),
  v.number(),
  v.check(Number.isFinite, "Expected a finite number"),
);

export function validateIcao(value: unknown): string {
  const result = v.safeParse(icaoSchema, value);
  if (!result.success) {
    throw createError({ statusCode: 400, message: "Invalid ICAO code" });
  }
  return result.output;
}
