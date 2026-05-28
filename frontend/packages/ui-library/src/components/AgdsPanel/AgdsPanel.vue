<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string;
    shadow?: boolean;
  }>(),
  {
    title: undefined,
    shadow: false,
  },
);
</script>

<template>
  <section class="se-panel" :class="{ 'se-panel--shadow': shadow }" data-card="root">
    <div class="se-panel__inner" data-card="inner">
      <h3 v-if="title" class="se-panel__title">{{ title }}</h3>
      <slot />
    </div>
  </section>
</template>
