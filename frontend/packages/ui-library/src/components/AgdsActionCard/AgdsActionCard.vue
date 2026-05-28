<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    href: string;
    title: string;
    description?: string;
    headingLevel?: 'h2' | 'h3';
    shadow?: boolean;
  }>(),
  {
    description: undefined,
    headingLevel: 'h3',
    shadow: true,
  },
);

const headingTag = computed(() => props.headingLevel);
</script>

<template>
  <article class="se-action-card" :class="{ 'se-action-card--shadow': shadow }" data-card="root">
    <div class="se-action-card__inner" data-card="inner">
      <div v-if="$slots.icon" class="se-action-card__icon" aria-hidden="true">
        <slot name="icon" />
      </div>

      <component :is="headingTag" class="se-action-card__title">
        <a class="se-action-card__link" :href="href">{{ title }}</a>
        <span v-if="$slots.badge" class="se-action-card__badge">
          <slot name="badge" />
        </span>
      </component>

      <p v-if="description" class="se-action-card__description">{{ description }}</p>
      <div v-if="$slots.default" class="se-action-card__content">
        <slot />
      </div>
    </div>
  </article>
</template>
