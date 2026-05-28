<script setup lang="ts">
import { computed } from 'vue';
import AgdsField from '../AgdsField/AgdsField.vue';

defineOptions({
  inheritAttrs: false,
});

type AgdsSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type AgdsSelectOptionGroup = {
  label: string;
  disabled?: boolean;
  options: AgdsSelectOption[];
};

const props = withDefaults(
  defineProps<{
    id: string;
    label: string;
    modelValue: string;
    options: Array<AgdsSelectOption | AgdsSelectOptionGroup>;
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

function isOptionGroup(option: AgdsSelectOption | AgdsSelectOptionGroup): option is AgdsSelectOptionGroup {
  return 'options' in option;
}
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
    <div class="se-select">
      <select
        v-bind="$attrs"
        :id="id"
        class="se-select__control"
        :class="{ 'se-select__control--block': block }"
        :value="modelValue"
        :aria-describedby="describedBy"
        :aria-invalid="Boolean(error)"
        :aria-required="required"
        @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
      >
        <option v-if="placeholder" value="">{{ placeholder }}</option>
        <template v-for="option in options" :key="isOptionGroup(option) ? option.label : option.value">
          <optgroup v-if="isOptionGroup(option)" :label="option.label" :disabled="option.disabled">
            <option
              v-for="groupOption in option.options"
              :key="groupOption.value"
              :value="groupOption.value"
              :disabled="groupOption.disabled"
            >
              {{ groupOption.label }}
            </option>
          </optgroup>
          <option v-else :value="option.value" :disabled="option.disabled">
            {{ option.label }}
          </option>
        </template>
      </select>
      <svg
        class="se-select__icon"
        aria-hidden="true"
        focusable="false"
        viewBox="0 0 24 24"
      >
        <path d="M7 10l5 5 5-5" />
      </svg>
    </div>
  </AgdsField>
</template>
