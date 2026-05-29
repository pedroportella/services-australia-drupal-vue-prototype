<script setup lang="ts">
type AgdsStackElement = 'div' | 'section' | 'ul';
type AgdsStackGap = 'sm' | 'md' | 'lg' | 'xl';

withDefaults(
  defineProps<{
    as?: AgdsStackElement;
    gap?: AgdsStackGap;
    labelledby?: string;
  }>(),
  {
    as: 'div',
    gap: 'lg',
  },
);
</script>

<template>
  <component
    :is="as"
    class="se-stack"
    :class="`se-stack--${gap}`"
    :aria-labelledby="labelledby"
  >
    <slot />
  </component>
</template>
