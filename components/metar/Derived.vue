<script setup lang="ts">
import is from "@sindresorhus/is";
import { processNumber } from "number-helper-functions";

const props = defineProps<{
  metar: IMetar;
  airportInfo: Airport | null;
}>();

const FOG_RISK_SPREAD_C = 2;
const temperature = computed(() => props.metar.temperature?.celsius);
const dewpoint = computed(() => props.metar.dewpoint?.celsius);
const spread = computed(() => is.number(temperature.value) && is.number(dewpoint.value) ? temperature.value - dewpoint.value : null);
const fogRisk = computed(() => spread.value !== null && spread.value <= FOG_RISK_SPREAD_C);
const elevation = computed(() => props.airportInfo?.icao === props.metar.icao ? props.airportInfo.elevation : undefined);
const pressureMb = computed(() => is.number(props.metar.barometer.mb) ? props.metar.barometer.mb : is.number(props.metar.barometer.hg) ? props.metar.barometer.hg * 33.8638866667 : undefined);
const pressureAlt = computed(() => is.number(elevation.value) && is.number(pressureMb.value) ? `${Math.round(pressureAltitude(elevation.value, pressureMb.value))} ft` : "–");
const densityAlt = computed(() => is.number(elevation.value) && is.number(pressureMb.value) && is.number(temperature.value) ? `${Math.round(densityAltitude(elevation.value, pressureMb.value, temperature.value))} ft` : "–");

const rows = computed(() => [
  { title: "Temp/dew point spread", value: spread.value === null ? "–" : `${processNumber(spread.value, 1)} ºC` },
  { title: "Pressure altitude", value: pressureAlt.value },
  { title: "Density altitude", value: densityAlt.value },
]);
</script>

<template lang="pug">
u-card
  template(#header) #[icon(name="bi:calculator")] Derived
  info-table(:rows="rows")
  u-alert.m-3.mt-0(
    v-if="fogRisk",
    color="warning",
    variant="subtle",
    title="Small spread: fog or low clouds likely"
  )
</template>
