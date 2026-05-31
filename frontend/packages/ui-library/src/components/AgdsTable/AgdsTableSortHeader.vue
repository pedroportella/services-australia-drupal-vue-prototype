<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  label: string;
  columnKey: string;
  sortKey?: string;
  sortDirection?: 'ascending' | 'descending';
}>();

const emit = defineEmits<{
  sort: [columnKey: string];
}>();

const ariaSort = computed(() => (props.sortKey === props.columnKey ? props.sortDirection : 'none'));
</script>

<template>
  <th scope="col" :aria-sort="ariaSort">
    <button class="se-table__sort-button" type="button" @click="emit('sort', columnKey)">
      <span>{{ label }}</span>
      <span class="se-table__sort-icon" aria-hidden="true" />
    </button>
  </th>
</template>
