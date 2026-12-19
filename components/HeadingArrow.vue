<template lang="pug">
icon(name="tabler:arrow-narrow-up", :style="style", size="20", :role="label ? 'img' : undefined", :aria-label="label", :aria-hidden="label ? undefined : 'true'")
</template>

<script setup lang="ts">
const props = defineProps<{
  azimuth: number;
  label?: string;
}>();

const style = computed(() => ({
  transform: `rotate(${props.azimuth}deg)`,
}));
</script>
