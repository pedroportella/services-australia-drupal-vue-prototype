<script setup lang="ts">
withDefaults(
  defineProps<{
    value: string | number;
    tone?: 'action' | 'neutral';
  }>(),
  {
    tone: 'action',
  },
);
</script>

<template>
  <span class="se-notification-badge" :class="`se-notification-badge--${tone}`">
    {{ value }}
  </span>
</template>
