<template lang="pug">
u-card
  template(#header)
    .flex.items-center.justify-between.gap-2
      div #[icon(name="mdi:altimeter")] Altimeter
  info-table(:rows="rows")
</template>

<script setup lang="ts">
import is from "@sindresorhus/is";
import { processNumber } from "number-helper-functions";

const props = defineProps<{
  metar: IMetar;
}>();

const rows = computed(() => [
  { title: "Inches", value: is.number(props.metar.barometer.hg) ? processNumber(props.metar.barometer.hg) : "–" },
  { title: "Millibars", value: is.number(props.metar.barometer.mb) ? processNumber(props.metar.barometer.mb) : "–" },
]);
</script>
