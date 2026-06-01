<script setup lang="ts">
import { computed } from 'vue';
import { AgdsIcon } from '@se/ui-assets';

type PaginationItem =
  | { type: 'direction'; direction: 'left' | 'right'; pageNumber: number }
  | { type: 'page'; pageNumber: number; isActive: boolean }
  | { type: 'separator'; missingLeftPageNumber: number; missingRightPageNumber: number };

const props = withDefaults(
  defineProps<{
    currentPage: number;
    totalItems: number;
    pageSize: number;
    pageSizeOptions?: number[];
    singularNoun?: string;
    pluralNoun?: string;
    label?: string;
    windowLimit?: number;
  }>(),
  {
    pageSizeOptions: () => [10, 20, 50, 100],
    singularNoun: 'item',
    pluralNoun: 'items',
    label: 'Pagination',
    windowLimit: 3,
  },
);

const emit = defineEmits<{
  'update:currentPage': [page: number];
  'update:pageSize': [pageSize: number];
}>();

const totalPages = computed(() => Math.max(Math.ceil(props.totalItems / props.pageSize), 1));
const firstItem = computed(() => (props.totalItems === 0 ? 0 : ((props.currentPage - 1) * props.pageSize) + 1));
const lastItem = computed(() => Math.min(props.currentPage * props.pageSize, props.totalItems));
const itemRangeText = computed(() => {
  const noun = props.totalItems === 1 ? props.singularNoun : props.pluralNoun;

  return `${firstItem.value} – ${lastItem.value} of ${props.totalItems} ${noun}`;
});
const paginationItems = computed<PaginationItem[]>(() => {
  const items: PaginationItem[] = [];
  let minPage = 1;
  let maxPage = totalPages.value;

  if (props.windowLimit < totalPages.value) {
    const rightLimit = Math.floor(props.windowLimit / 2);
    const leftLimit = rightLimit + (props.windowLimit % 2) - 1;

    minPage = props.currentPage - leftLimit;
    maxPage = props.currentPage + rightLimit;

    if (minPage < 1) {
      maxPage = props.windowLimit;
      minPage = 1;
    }

    if (maxPage > totalPages.value) {
      minPage = totalPages.value - props.windowLimit + 1;
      maxPage = totalPages.value;
    }
  }

  if (props.currentPage > 1) {
    items.push({ type: 'direction', direction: 'left', pageNumber: props.currentPage - 1 });
  }

  if (minPage > 1) {
    items.push({ type: 'page', pageNumber: 1, isActive: props.currentPage === 1 });

    if (minPage > 3) {
      items.push({ type: 'separator', missingLeftPageNumber: 2, missingRightPageNumber: minPage - 1 });
    } else if (minPage !== 2) {
      items.push({ type: 'page', pageNumber: 2, isActive: props.currentPage === 2 });
    }
  }

  for (let page = minPage; page <= maxPage; page += 1) {
    items.push({ type: 'page', pageNumber: page, isActive: props.currentPage === page });
  }

  if (maxPage + 1 < totalPages.value) {
    if (maxPage + 1 !== totalPages.value - 1) {
      items.push({
        type: 'separator',
        missingLeftPageNumber: maxPage + 1,
        missingRightPageNumber: totalPages.value - 1,
      });
    } else {
      items.push({
        type: 'page',
        pageNumber: totalPages.value - 1,
        isActive: props.currentPage === totalPages.value - 1,
      });
    }
  }

  if (maxPage < totalPages.value) {
    items.push({ type: 'page', pageNumber: totalPages.value, isActive: props.currentPage === totalPages.value });
  }

  if (props.currentPage < totalPages.value) {
    items.push({ type: 'direction', direction: 'right', pageNumber: props.currentPage + 1 });
  }

  return items;
});

function goToPage(page: number) {
  const nextPage = Math.min(Math.max(page, 1), totalPages.value);

  if (nextPage !== props.currentPage) {
    emit('update:currentPage', nextPage);
  }
}

function updatePageSize(event: Event) {
  const target = event.target;

  if (target instanceof HTMLSelectElement) {
    emit('update:pageSize', Number(target.value));
  }
}
</script>

<template>
  <div
    v-if="totalItems > 0"
    class="se-pagination"
  >
    <nav :aria-label="label">
      <ol class="se-pagination__list">
        <li
          v-for="(item, index) in paginationItems"
          :key="`${item.type}-${index}-${'pageNumber' in item ? item.pageNumber : item.missingLeftPageNumber}`"
          class="se-pagination__item"
          :class="{
            'se-pagination__item--previous': item.type === 'direction' && item.direction === 'left',
            'se-pagination__item--next': item.type === 'direction' && item.direction === 'right',
          }"
        >
          <button
            v-if="item.type === 'direction'"
            class="se-pagination__direction"
            type="button"
            :aria-label="`Go to ${item.direction === 'left' ? 'previous' : 'next'} page`"
            @click="goToPage(item.pageNumber)"
          >
            <AgdsIcon
              v-if="item.direction === 'left'"
              class="se-pagination__direction-icon"
              name="arrow-left"
              size="sm"
            />
            <span class="se-pagination__direction-text">{{ item.direction === 'left' ? 'Previous' : 'Next' }}</span>
            <AgdsIcon
              v-if="item.direction === 'right'"
              class="se-pagination__direction-icon"
              name="arrow-right"
              size="sm"
            />
          </button>

          <button
            v-else-if="item.type === 'page'"
            class="se-pagination__page"
            type="button"
            :aria-current="item.isActive ? 'page' : undefined"
            :aria-label="`Go to page ${item.pageNumber}`"
            @click="goToPage(item.pageNumber)"
          >
            {{ item.pageNumber }}
          </button>

          <span
            v-else
            class="se-pagination__separator"
            :aria-label="`… Pages ${item.missingLeftPageNumber} to ${item.missingRightPageNumber} are hidden. Use the Previous and Next buttons to navigate`"
          >
            …
          </span>
        </li>
      </ol>
    </nav>

    <div class="se-pagination__secondary">
      <p class="se-pagination__status" role="status">{{ itemRangeText }}</p>

      <label class="se-pagination__page-size">
        <span class="se-pagination__page-size-label">Items per page</span>
        <span class="se-pagination__select-wrap">
          <select class="se-pagination__select" :value="pageSize" @change="updatePageSize">
            <option v-for="option in pageSizeOptions" :key="option" :value="option">{{ option }}</option>
          </select>
          <span class="se-pagination__select-icon" aria-hidden="true">⌄</span>
        </span>
      </label>
    </div>
  </div>
</template>
