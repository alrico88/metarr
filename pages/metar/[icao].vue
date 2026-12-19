<template lang="pug">
u-container
  .flex.flex-col.gap-4
    airport-info(
      :key="icao",
      :icao="icao",
      :data="airportData",
      :pending="pending",
      :error="error != null"
    )
    metar-info(:key="icao", :icao="icao", :airport-info="airportData")
    taf-info(:key="icao", :icao="icao")
    atis-info(:key="icao", :icao="icao")
</template>

<script setup lang="ts">
const route = useRoute();
const icao = computed(() => (route.params.icao as string).toUpperCase());

const {
  data: airportData,
  error,
  pending,
} = useLazyFetch<Airport>(() => `/api/airport/${icao.value}/data`);

const { addRecent } = useSavedAirports();

watch(
  airportData,
  (data) => {
    if (data) {
      addRecent(data.icao);
    }
  },
  { immediate: true },
);

useSeoMeta({
  title: () => `${icao.value} - ${airportData.value?.name ?? ""} METAR`,
  description: () => `Check the parsed METAR data for ${icao.value}`,
});
</script>
