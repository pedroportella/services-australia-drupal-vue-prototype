<script setup lang="ts">
import { computed, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    title?: string;
    headingLevel?: 'h2' | 'h3' | 'h4' | 'h5';
    tone?: 'neutral' | 'info';
    variant?: 'regular' | 'compact' | 'feature';
  }>(),
  {
    title: undefined,
    headingLevel: 'h2',
    tone: 'neutral',
    variant: 'regular',
  },
);

const titleId = useId();
const rootLabelledby = computed(() => (props.title ? titleId : undefined));
</script>

<template>
  <section
    class="se-callout"
    :class="[`se-callout--${tone}`, `se-callout--${variant}`]"
    :aria-labelledby="rootLabelledby"
  >
    <div v-if="tone === 'info'" class="se-callout__icon" aria-hidden="true">i</div>
    <div class="se-callout__content">
      <component :is="headingLevel" v-if="title" :id="titleId" class="se-callout__title">
        {{ title }}
      </component>
      <slot />
    </div>
  </section>
</template>
