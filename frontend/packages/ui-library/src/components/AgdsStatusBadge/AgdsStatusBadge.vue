<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'neutral' | 'info' | 'warning' | 'success';
  }>(),
  {
    tone: 'neutral',
  },
);
</script>

<template>
  <span class="se-status-badge" :class="`se-status-badge--${tone}`">
    <slot />
  </span>
</template>
