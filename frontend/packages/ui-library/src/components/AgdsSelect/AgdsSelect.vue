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
    options: Array<{
      value: string;
      label: string;
    }>;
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

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const describedBy = computed(() =>
  [props.hint ? `${props.id}-hint` : null, props.error ? `${props.id}-error` : null].filter(Boolean).join(' ') || undefined,
);
</script>

<template>
  <AgdsField
    :id="id"
    :label="label"
    :hint="hint"
    :error="error"
    :required="required"
  >
    <select
      v-bind="$attrs"
      :id="id"
      class="se-select"
      :value="modelValue"
      :aria-describedby="describedBy"
      :aria-invalid="Boolean(error)"
      :required="required"
      @change="emit('update:modelValue', ($event.target as HTMLSelectElement).value)"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">
        {{ option.label }}
      </option>
    </select>
  </AgdsField>
</template>
