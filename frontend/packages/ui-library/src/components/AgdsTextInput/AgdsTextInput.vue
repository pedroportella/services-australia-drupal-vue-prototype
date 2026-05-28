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
    modelValue: string;
    type?: string;
    hint?: string;
    error?: string;
    required?: boolean;
    hideOptionalLabel?: boolean;
    block?: boolean;
    maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  }>(),
  {
    type: 'text',
    hint: undefined,
    error: undefined,
    required: false,
    hideOptionalLabel: false,
    block: false,
    maxWidth: 'md',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const describedBy = computed(() =>
  [props.error ? `${props.id}-error` : null, props.hint ? `${props.id}-hint` : null].filter(Boolean).join(' ') || undefined,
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
      class="se-text-input"
      :class="{ 'se-text-input--block': block }"
      :type="type"
      :value="modelValue"
      :aria-describedby="describedBy"
      :aria-invalid="Boolean(error)"
      :aria-required="required"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    >
  </AgdsField>
</template>
