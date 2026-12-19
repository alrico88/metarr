<script setup lang="ts">
const { favorites, recents, removeFavorite, removeRecent, clearRecents } = useSavedAirports();
const ids = computed(() => [...new Set([...favorites.value, ...recents.value])]);
const { data: summaries } = useAsyncData(
  "saved-airport-summaries",
  async () => {
    if (!ids.value.length) {
      return [];
    }

    return $fetch<StationSummary[]>("/api/stations/summary", {
      query: { ids: ids.value.join(",") },
    });
  },
  {
    watch: [ids],
    default: () => [],
  },
);
const summaryMap = computed(() => new Map((summaries.value ?? []).map(item => [item.icao, item])));
</script>

<template lang="pug">
.grid.grid-cols-1.gap-4(class="md:grid-cols-2")
  airport-shortcuts(title="Favorites", :icaos="favorites", :summaries="summaryMap", @remove="removeFavorite", empty-text="Star an airport on its METAR page to pin it here.")
  airport-shortcuts(title="Recently viewed", :icaos="recents", :summaries="summaryMap", clearable, @clear="clearRecents", @remove="removeRecent", empty-text="Airports you check will show up here.")
</template>
