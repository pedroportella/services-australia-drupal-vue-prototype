<script setup lang="ts">
import { computed } from 'vue';
import AgdsField from '../AgdsField/AgdsField.vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    accept?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    hideOptionalLabel?: boolean;
    block?: boolean;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  }>(),
  {
    accept: undefined,
    hint: undefined,
    error: undefined,
    required: false,
    hideOptionalLabel: false,
    block: false,
    maxWidth: 'md',
  },
);

const describedBy = computed(() =>
  [props.hint ? `${props.id}-hint` : null, props.error ? `${props.id}-error` : null].filter(Boolean).join(' ') || undefined,
);

const fieldStyle = computed(() => ({
  '--se-field-max-width': props.block ? 'none' : `var(--csr-agds-field-max-width-${props.maxWidth})`,
}));
</script>

<template>
  <AgdsField
    :id="id"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
    :hide-optional-label="hideOptionalLabel"
    :style="fieldStyle"
  >
    <input
      v-bind="$attrs"
      :id="id"
      class="se-file-input"
      :class="{ 'se-file-input--block': block }"
      type="file"
      :accept="accept"
      :aria-describedby="describedBy"
      :aria-invalid="Boolean(error)"
      :required="required"
    >
  </AgdsField>
</template>
