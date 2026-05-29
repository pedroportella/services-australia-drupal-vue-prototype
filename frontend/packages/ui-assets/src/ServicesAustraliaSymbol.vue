<script setup lang="ts">
withDefaults(
  defineProps<{
    decorative?: boolean;
    label?: string;
  }>(),
  {
    decorative: true,
    label: 'Services Australia',
  },
);
</script>

<template>
  <svg
    class="se-services-australia-symbol"
    viewBox="0 0 50 56"
    focusable="false"
    :aria-hidden="decorative ? 'true' : undefined"
    :aria-label="!decorative ? label : undefined"
    role="img"
  >
    <path
      d="M16.65,11.69V44.31L5.7,55a3.38,3.38,0,0,1-2.37,1A3.31,3.31,0,0,1,0,52.73V3.26A3.29,3.29,0,0,1,3.33,0h0A3.27,3.27,0,0,1,5.66.94ZM22.35,1A3.35,3.35,0,0,0,20,0a3.29,3.29,0,0,0-3.33,3.25h0v8.43L33.33,28,16.67,44.29v8.44A3.29,3.29,0,0,0,20,56,3.33,3.33,0,0,0,22.35,55L50,28Z"
    />
  </svg>
</template>

