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
    rows?: number;
    hint?: string;
    error?: string;
    required?: boolean;
    hideOptionalLabel?: boolean;
    block?: boolean;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  }>(),
  {
    rows: 3,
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
    <textarea
      v-bind="$attrs"
      :id="id"
      class="se-textarea"
      :class="{ 'se-textarea--block': block }"
      :value="modelValue"
      :rows="rows"
      :aria-describedby="describedBy"
      :aria-invalid="Boolean(error)"
      :required="required"
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
  </AgdsField>
</template>
