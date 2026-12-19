<template lang="pug">
u-card
  template(#header) #[icon(name="bi:cloud-rain")] Weather phenomena
  data-table(
    :fields="fields",
    :items="metar.conditions",
    sort-column="code",
    empty-text="No phenomena"
  )
</template>

<script setup lang="ts">
import type { FieldDef } from "../DataTable.vue";

const props = defineProps<{
  metar: IMetar;
}>();

function phenomenaFormatter(ph: string): string {
  /**
   * Sourced from `python-metar-taf-parser`
   * @link https://github.com/mivek/python-metar-taf-parser
   */
  const translationKeys = {
    RA: "Rain",
    DZ: "Drizzle",
    SN: "Snow",
    SG: "Snow Grains",
    PL: "Ice Pellets",
    IC: "Ice Crystals",
    GR: "Hail",
    GS: "Small Hail",
    UP: "Unknown Precipitation",
    FG: "Fog",
    VA: "Volcanic Ash",
    BR: "Mist",
    HZ: "Haze",
    DU: "Widespread Dust",
    FU: "Smoke",
    SA: "Sand",
    PY: "Spray",
    SQ: "Squall",
    PO: "Sand Whirls",
    DS: "Duststorm",
    SS: "Sandstorm",
    FC: "Funnel Cloud",
    FZ: "Freezing",
    SH: "Showers",
    MI: "Shallow",
    BC: "Patches",
    PR: "Partial",
    DR: "Drifting",
    TS: "Thunderstorm",
    BL: "Blowing",
    VC: "In the Vicinity",
    RE: "Recent",
  };

  const parts = ph.match(/^(\+|-|VC|RE)?(MI|PR|BC|DR|BL|SH|TS|FZ)?(RA|DZ|SN|SG|PL|IC|GR|GS|UP|FG|VA|BR|HZ|DU|FU|SA|PY|SQ|PO|DS|SS|FC)+$/);
  if (!parts) return ph;
  return [parts[1], parts[2], ...(parts[3]?.match(/RA|DZ|SN|SG|PL|IC|GR|GS|UP|FG|VA|BR|HZ|DU|FU|SA|PY|SQ|PO|DS|SS|FC/g) ?? [])].filter(Boolean).map(token => translationKeys[token as keyof typeof translationKeys] ?? token).join(" ");
}

const fields: FieldDef[] = [
  {
    label: "Phenomena",
    key: "code",
    sortable: true,
    formatter: d => phenomenaFormatter(d as string),
  },
];
</script>
