<script setup lang="ts">
import { AGDS_ICON_PATHS, type AgdsIconName } from './index';

withDefaults(
  defineProps<{
    name: AgdsIconName;
    size?: 'sm' | 'md';
    decorative?: boolean;
    label?: string;
  }>(),
  {
    size: 'md',
    decorative: true,
    label: undefined,
  },
);
</script>

<template>
  <svg
    class="se-icon"
    :class="`se-icon--${size}`"
    viewBox="0 0 24 24"
    focusable="false"
    :aria-hidden="decorative ? 'true' : undefined"
    :aria-label="!decorative ? label : undefined"
    role="img"
  >
    <path v-for="path in AGDS_ICON_PATHS[name]" :key="path" :d="path" />
  </svg>
</template>
