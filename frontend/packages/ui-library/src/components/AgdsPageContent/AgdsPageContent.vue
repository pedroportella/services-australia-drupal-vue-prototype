<script setup lang="ts">
type AgdsPageContentElement = 'div' | 'main' | 'section';
type AgdsPageContentWidth = 'container' | 'bodyText' | 'none';

withDefaults(
  defineProps<{
    as?: AgdsPageContentElement;
    labelledby?: string;
    maxWidth?: AgdsPageContentWidth;
  }>(),
  {
    as: 'div',
    maxWidth: 'container',
  },
);
</script>

<template>
  <component
    :is="as"
    class="se-page-content"
    :class="`se-page-content--${maxWidth}`"
    :aria-labelledby="labelledby"
  >
    <slot />
  </component>
</template>
