<script setup lang="ts">
withDefaults(
  defineProps<{
    appearance?: 'regular' | 'subtle';
    tone?: 'neutral' | 'info' | 'warning' | 'success';
  }>(),
  {
    appearance: 'regular',
    tone: 'neutral',
  },
);
</script>

<template>
  <span
    class="se-status-badge"
    :class="[`se-status-badge--${tone}`, `se-status-badge--${appearance}`]"
  >
    <slot />
  </span>
</template>
