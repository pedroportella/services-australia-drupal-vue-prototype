<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    as?: 'td' | 'th';
    colSpan?: number;
    rowSpan?: number;
    scope?: 'col' | 'row' | 'colgroup' | 'rowgroup';
    textAlign?: 'left' | 'center' | 'right';
    width?: string;
  }>(),
  {
    as: 'th',
    colSpan: undefined,
    rowSpan: undefined,
    scope: undefined,
    textAlign: 'left',
    width: undefined,
  },
);

const headerStyle = computed(() => ({
  '--se-table-header-width': props.width,
}));
</script>

<template>
  <component
    :is="as"
    class="se-table__header"
    :class="`se-table__header--${textAlign}`"
    :colspan="colSpan"
    :rowspan="rowSpan"
    :scope="as === 'th' ? scope : undefined"
    :style="headerStyle"
  >
    <slot />
  </component>
</template>
