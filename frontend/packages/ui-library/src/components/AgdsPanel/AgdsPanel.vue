<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
  }>(),
  {
    title: undefined,
  },
);
</script>

<template>
  <section class="se-panel">
    <h3 v-if="title" class="se-panel__title">{{ title }}</h3>
    <slot />
  </section>
</template>
