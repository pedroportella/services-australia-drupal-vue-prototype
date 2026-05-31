<script setup lang="ts">
import { computed } from 'vue';
import { AgdsIcon, type AgdsIconName } from '@se/ui-assets';

const props = defineProps<{
  label: string;
  columnKey: string;
  sortKey?: string;
  sortDirection?: 'ascending' | 'descending';
  textAlign?: 'left' | 'center' | 'right';
}>();

const emit = defineEmits<{
  sort: [columnKey: string];
}>();

const isActive = computed(() => props.sortKey === props.columnKey);
const ariaSort = computed(() => (isActive.value ? props.sortDirection : undefined));
const sortIcon = computed<AgdsIconName>(() => {
  if (props.sortDirection === 'ascending' && isActive.value) {
    return 'arrow-up';
  }

  if (props.sortDirection === 'descending' && isActive.value) {
    return 'arrow-down';
  }

  return 'arrow-up-down';
});
</script>

<template>
  <th
    class="se-table__sortable-heading"
    :class="[
      `se-table__sortable-heading--${textAlign ?? 'left'}`,
      { 'se-table__sortable-heading--active': isActive },
    ]"
    scope="col"
    :aria-sort="ariaSort"
  >
    <button class="se-table__sort-button" type="button" @click="emit('sort', columnKey)">
      <span class="se-table__sort-label">{{ label }}</span>
      <AgdsIcon class="se-table__sort-icon" :name="sortIcon" size="sm" />
    </button>
  </th>
</template>
