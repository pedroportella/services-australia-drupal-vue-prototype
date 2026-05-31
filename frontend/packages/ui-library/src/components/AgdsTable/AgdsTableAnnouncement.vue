<script setup lang="ts">
withDefaults(
  defineProps<{
    message?: string;
  }>(),
  {
    message: '',
  },
);
</script>

<template>
  <p class="se-table__announcement visually-hidden" aria-live="polite" aria-atomic="true">
    {{ message }}
  </p>
</template>
