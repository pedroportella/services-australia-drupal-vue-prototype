<script setup lang="ts">
import ServicesAustraliaSymbol from './ServicesAustraliaSymbol.vue';
import ServicesAustraliaWordmark from './ServicesAustraliaWordmark.vue';

withDefaults(
  defineProps<{
    label?: string;
  }>(),
  {
    label: 'Services Australia',
  },
);
</script>

<template>
  <span class="se-services-australia-logo" role="img" :aria-label="label">
    <ServicesAustraliaSymbol class="se-services-australia-logo__symbol" decorative />
    <ServicesAustraliaWordmark class="se-services-australia-logo__wordmark" decorative />
  </span>
</template>

