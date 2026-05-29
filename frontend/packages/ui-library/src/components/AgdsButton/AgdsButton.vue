<script setup lang="ts">
import { computed } from 'vue';
import { AgdsIcon, type AgdsIconName } from '@se/ui-assets';

const props = withDefaults(
  defineProps<{
    href?: string;
    variant?: 'primary' | 'secondary' | 'tertiary' | 'text';
    size?: 'sm' | 'md';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    block?: boolean;
    loading?: boolean;
    iconBefore?: AgdsIconName;
    iconAfter?: AgdsIconName;
    ariaLabel?: string;
  }>(),
  {
    variant: 'primary',
    size: 'md',
    type: 'button',
    disabled: false,
    block: false,
    loading: false,
    iconBefore: undefined,
    iconAfter: undefined,
    ariaLabel: undefined,
  },
);

const tag = computed(() => (props.href ? 'a' : 'button'));
const isDisabled = computed(() => props.disabled || props.loading);
</script>

<template>
  <component
    :is="tag"
    class="se-button"
    :class="[`se-button--${variant}`, `se-button--${size}`, { 'se-button--block': block, 'se-button--loading': loading }]"
    :href="href"
    :type="href ? undefined : type"
    :disabled="href ? undefined : isDisabled"
    :aria-disabled="href && isDisabled ? 'true' : undefined"
    :aria-label="ariaLabel"
  >
    <span v-if="loading" class="se-button__spinner" aria-hidden="true" />
    <AgdsIcon
      v-if="iconBefore && !loading"
      class="se-button__icon"
      :name="iconBefore"
      size="sm"
    />
    <span class="se-button__label">
      <slot />
    </span>
    <AgdsIcon
      v-if="iconAfter"
      class="se-button__icon"
      :name="iconAfter"
      size="sm"
    />
  </component>
</template>
