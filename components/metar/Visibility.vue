<template lang="pug">
u-card
  template(#header)
    .flex.items-center.justify-between.gap-2
      div #[icon(name="tabler:eye-check")] Visibility
      simple-chooser(:options="unitOpts", v-model="units")
  info-table(:rows="rows")
    template(#value="{ row }")
      icon(
        v-if="row.title === 'CAVOK'",
        :name="cavok ? 'tabler:square-rounded-check' : 'tabler:square-rounded-x'",
        :style="{ color: cavok ? 'green' : 'red' }",
        size="30"
      )
      .font-mono(v-else) {{ row.value }}{{ row.title === "Distance" && row.value !== "–" ? ` ${unitLabel}` : "" }}
</template>

<script setup lang="ts">
const props = defineProps<{
  metar: IMetar;
}>();

type DistanceUnit = "meters" | "miles";

const units = useLocalStorage<DistanceUnit>("metarr:visibility-units", "meters", { initOnMounted: true });

const visibility = computed(() => props.metar.visibility?.[units.value] ?? props.metar.visibility?.[units.value === "meters" ? "meters_text" : "miles_text"] ?? "–");

const unitOpts = [
  {
    text: "m.",
    value: "meters",
  },
  {
    text: "miles",
    value: "miles",
  },
];

const unitLabel = computed(() => (units.value === "meters" ? "m" : "SM"));

const cavok = computed(() => props.metar.raw_parts.includes("CAVOK"));

const rows = computed(() => [
  { title: "CAVOK", value: cavok.value.toString() },
  { title: "Distance", value: visibility.value },
]);
</script>
