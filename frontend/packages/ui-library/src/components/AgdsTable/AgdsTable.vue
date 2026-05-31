<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';

const props = withDefaults(
  defineProps<{
    caption?: string;
    captionDescription?: string;
    ariaLabel?: string;
    rowCount?: number;
    scrollHint?: string;
  }>(),
  {
    caption: undefined,
    captionDescription: undefined,
    ariaLabel: undefined,
    rowCount: undefined,
    scrollHint: 'Scroll horizontally to see more table columns.',
  },
);

const scrollHintId = useId();
const scrollerRef = ref<HTMLElement | null>(null);
const tableRef = ref<HTMLTableElement | null>(null);
const hasHorizontalScroll = ref(false);
let resizeObserver: ResizeObserver | undefined;

const scrollerLabel = computed(() => {
  const label = props.caption ?? props.ariaLabel ?? '';

  return label ? `Table ${label}` : 'Table';
});

function updateScrollState() {
  const scroller = scrollerRef.value;

  if (!scroller) {
    return;
  }

  hasHorizontalScroll.value = scroller.scrollWidth > scroller.clientWidth + 1;
}

onMounted(() => {
  void nextTick(() => {
    updateScrollState();

    if (typeof ResizeObserver !== 'undefined' && scrollerRef.value) {
      resizeObserver = new ResizeObserver(updateScrollState);
      resizeObserver.observe(scrollerRef.value);

      if (tableRef.value) {
        resizeObserver.observe(tableRef.value);
      }
    }

    window.addEventListener('resize', updateScrollState);
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();

  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateScrollState);
  }
});
</script>

<template>
  <div class="se-table">
    <p v-if="hasHorizontalScroll" :id="scrollHintId" class="se-table__scroll-hint">{{ props.scrollHint }}</p>
    <div
      ref="scrollerRef"
      class="se-table__scroller"
      data-table-scroller
      role="region"
      :tabindex="hasHorizontalScroll ? 0 : -1"
      :aria-label="scrollerLabel"
      :aria-describedby="hasHorizontalScroll ? scrollHintId : undefined"
    >
      <table
        ref="tableRef"
        class="se-table__table"
        :aria-label="ariaLabel"
        :aria-rowcount="rowCount"
      >
        <caption v-if="caption" class="se-table__caption">
          {{ caption }}
          <span v-if="captionDescription" class="visually-hidden">{{ captionDescription }}</span>
        </caption>
        <slot />
      </table>
    </div>
  </div>
</template>
