<script setup lang="ts">
import { computed } from 'vue';
import { AgdsIcon } from '@se/ui-assets';
import AgdsField from '../AgdsField/AgdsField.vue';

defineOptions({
  inheritAttrs: false,
});

const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    hint?: string;
    error?: string;
    required?: boolean;
    hideOptionalLabel?: boolean;
    placeholder?: string;
    block?: boolean;
    maxWidth?: 'sm' | 'md' | 'lg' | 'xl';
  }>(),
  {
    hint: undefined,
    error: undefined,
    required: false,
    hideOptionalLabel: false,
    placeholder: undefined,
    block: false,
    maxWidth: 'xl',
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
    <div class="se-search-input" :class="{ 'se-search-input--block': block }">
      <AgdsIcon name="search" size="md" />
      <input
        v-bind="$attrs"
        :id="id"
        class="se-search-input__control"
        type="search"
        :value="modelValue"
        :placeholder="placeholder"
        :aria-describedby="describedBy"
        :aria-invalid="Boolean(error)"
        :aria-required="required"
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      >
    </div>
  </AgdsField>
</template>
