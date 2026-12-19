<template lang="pug">
u-card
  template(#header) #[icon(name="bi:cloudy")] Clouds
  data-table(
    :fields="fields",
    :items="metar.clouds",
    empty-text="No clouds",
    sort-column="feet",
    sort-order="desc"
  )
</template>

<script setup lang="ts">
import { get } from "es-toolkit/compat";
import type { FieldDef } from "../DataTable.vue";

const props = defineProps<{
  metar: IMetar;
}>();

function cloudFormatter(condition: string): string {
  /**
   * Sourced from `python-metar-taf-parser`
   * @link https://github.com/mivek/python-metar-taf-parser
   */
  const conditionTranslations = {
    SKC: "Sky clear",
    FEW: "Few",
    BKN: "Broken",
    SCT: "Scattered",
    OVC: "Overcast",
    NSC: "No significant cloud",
    CLR: "Clear below 12,000 ft",
    VV: "Vertical visibility",
    NCD: "No cloud detected",
    OVX: "Overcast obscured",
  };

  return get(conditionTranslations, condition, condition);
}

const fields: FieldDef[] = [
  {
    label: "Condition",
    key: "code",
    sortable: true,
    formatter: d => cloudFormatter(d as string),
  },
  {
    label: "Elevation (feet)",
    key: "feet",
    sortable: true,
  },
];
</script>
