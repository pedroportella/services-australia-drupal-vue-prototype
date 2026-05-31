<script setup lang="ts">
import { onMounted, ref, useId, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue?: boolean;
    id?: string;
    name?: string;
    value?: string;
    disabled?: boolean;
    indeterminate?: boolean;
    invalid?: boolean;
    size?: 'sm' | 'md';
    ariaLabel?: string;
    hideLabel?: boolean;
  }>(),
  {
    modelValue: false,
    id: undefined,
    name: undefined,
    value: undefined,
    disabled: false,
    indeterminate: false,
    invalid: false,
    size: 'md',
    ariaLabel: undefined,
    hideLabel: false,
  },
);

const emit = defineEmits<{
  'update:modelValue': [checked: boolean];
}>();

const autoId = useId();
const inputId = props.id ?? `se-checkbox-${autoId}`;
const inputRef = ref<HTMLInputElement | null>(null);

function syncIndeterminate() {
  if (inputRef.value) {
    inputRef.value.indeterminate = props.indeterminate;
  }
}

function updateChecked(event: Event) {
  const target = event.target;

  if (target instanceof HTMLInputElement) {
    emit('update:modelValue', target.checked);
  }
}

onMounted(syncIndeterminate);
watch(() => props.indeterminate, syncIndeterminate);
</script>

<template>
  <label class="se-checkbox" :class="[`se-checkbox--${size}`, { 'se-checkbox--disabled': disabled }]">
    <span class="se-checkbox__control">
      <input
        :id="inputId"
        ref="inputRef"
        class="se-checkbox__input"
        type="checkbox"
        :name="name"
        :value="value"
        :checked="indeterminate ? false : modelValue"
        :disabled="disabled"
        :aria-label="ariaLabel"
        :aria-checked="indeterminate ? 'mixed' : undefined"
        :aria-invalid="invalid || undefined"
        @change="updateChecked"
      >
      <span class="se-checkbox__indicator" aria-hidden="true">
        <svg
          v-if="indeterminate"
          class="se-checkbox__icon"
          viewBox="0 0 24 24"
          focusable="false"
        >
          <path d="M5 12h14" />
        </svg>
        <svg
          v-else
          class="se-checkbox__icon"
          viewBox="0 0 24 24"
          focusable="false"
        >
          <path d="m5 12 4 4 10-10" />
        </svg>
      </span>
    </span>
    <span class="se-checkbox__label" :class="{ 'visually-hidden': hideLabel }">
      <slot />
    </span>
  </label>
</template>
