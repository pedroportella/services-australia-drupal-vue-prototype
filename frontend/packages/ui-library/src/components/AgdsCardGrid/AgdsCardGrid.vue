<script setup lang="ts">
type AgdsCardGridElement = 'div' | 'ul';
type AgdsCardGridColumns = 1 | 2 | 3;

withDefaults(
  defineProps<{
    as?: AgdsCardGridElement;
    columns?: AgdsCardGridColumns;
    ariaLabel?: string;
  }>(),
  {
    as: 'ul',
    columns: 2,
  },
);
</script>

<template>
  <component
    :is="as"
    class="se-card-grid"
    :class="`se-card-grid--${columns}`"
    :aria-label="ariaLabel"
  >
    <slot />
  </component>
</template>
