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
  }>(),
  {
    accept: undefined,
    hint: undefined,
    error: undefined,
    required: false,
  },
);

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
    <input
      v-bind="$attrs"
      :id="id"
      class="se-file-input"
      type="file"
      :accept="accept"
      :aria-describedby="describedBy"
      :aria-invalid="Boolean(error)"
      :required="required"
    >
  </AgdsField>
</template>
