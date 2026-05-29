<script setup lang="ts">
withDefaults(
  defineProps<{
    ariaHidden?: boolean;
  }>(),
  {
    ariaHidden: true,
  },
);
</script>

<template>
  <hr class="se-divider" :aria-hidden="ariaHidden">
</template>
