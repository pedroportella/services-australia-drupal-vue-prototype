<script setup lang="ts">
withDefaults(
  defineProps<{
    id: string;
    label: string;
    hint?: string;
    error?: string;
    required?: boolean;
  }>(),
  {
    hint: undefined,
    error: undefined,
    required: false,
  },
);
</script>

<template>
  <div class="se-field">
    <label class="se-field__label" :for="id">
      {{ label }}
      <span v-if="required" class="se-field__required" aria-hidden="true">*</span>
    </label>
    <p v-if="hint" :id="`${id}-hint`" class="se-field__hint">{{ hint }}</p>
    <slot />
    <p v-if="error" :id="`${id}-error`" class="se-field__error">{{ error }}</p>
  </div>
</template>
