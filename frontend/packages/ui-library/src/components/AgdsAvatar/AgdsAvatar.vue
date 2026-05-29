<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    name: string;
    tone?: 'neutral' | 'action';
    size?: 'sm' | 'md' | 'lg' | 'xl' | 'xxl' | 'xxxl';
    ariaHidden?: boolean;
    ariaLabel?: string;
  }>(),
  {
    tone: 'neutral',
    size: 'md',
    ariaHidden: undefined,
    ariaLabel: undefined,
  },
);

const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join(''),
);
</script>

<template>
  <span
    class="se-avatar"
    :class="[`se-avatar--${tone}`, `se-avatar--${size}`]"
    :aria-hidden="ariaHidden"
    :aria-label="ariaLabel"
  >
    {{ initials }}
  </span>
</template>
