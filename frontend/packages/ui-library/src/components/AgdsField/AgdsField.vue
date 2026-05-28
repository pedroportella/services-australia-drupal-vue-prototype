<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    label: string;
    hint?: string;
    error?: string;
    required?: boolean;
    hideOptionalLabel?: boolean;
  }>(),
  {
    hint: undefined,
    error: undefined,
    required: false,
    hideOptionalLabel: false,
  },
);
</script>

<template>
  <div class="se-field" :class="{ 'se-field--invalid': Boolean(error) }" data-field-container>
    <label class="se-field__label" :for="id">
      <span class="se-field__label-text">{{ label }}</span>
      <span v-if="!required && !hideOptionalLabel" class="se-field__secondary-label"> (optional)</span>
    </label>
    <p v-if="hint" :id="`${id}-hint`" class="se-field__hint">{{ hint }}</p>
    <p v-if="error" :id="`${id}-error`" class="se-field__error">{{ error }}</p>
    <slot />
    <div class="se-field__width-spacer" aria-hidden="true" />
  </div>
</template>
