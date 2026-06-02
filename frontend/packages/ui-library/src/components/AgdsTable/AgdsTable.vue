<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { AgdsIcon } from '@se/ui-assets';

const props = withDefaults(
  defineProps<{
    caption?: string;
    captionDescription?: string;
    captionDisplay?: 'visible' | 'hidden';
    ariaLabel?: string;
    rowCount?: number;
    scrollHint?: string;
  }>(),
  {
    caption: undefined,
    captionDescription: undefined,
    captionDisplay: 'visible',
    ariaLabel: undefined,
    rowCount: undefined,
    scrollHint: 'Scroll horizontally to see more table columns.',
  },
);

const scrollHintId = useId();
const scrollerRef = ref<HTMLElement | null>(null);
const tableRef = ref<HTMLTableElement | null>(null);
const trackRef = ref<HTMLElement | null>(null);
const thumbRef = ref<HTMLButtonElement | null>(null);
const hasHorizontalScroll = ref(false);
const showLeftShadow = ref(false);
const showRightShadow = ref(false);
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
  showLeftShadow.value = hasHorizontalScroll.value && scroller.scrollLeft > 0;
  showRightShadow.value = hasHorizontalScroll.value
    && Math.ceil(scroller.scrollLeft + scroller.clientWidth) < scroller.scrollWidth;

  updateThumbState();
  void nextTick(updateThumbState);
}

function updateThumbState() {
  const scroller = scrollerRef.value;
  const track = trackRef.value;
  const thumb = thumbRef.value;

  if (!scroller || !track || !thumb || !hasHorizontalScroll.value) {
    return;
  }

  const trackWidth = track.clientWidth;
  const thumbWidth = Math.max(24, (scroller.clientWidth / scroller.scrollWidth) * trackWidth);
  const scrollableWidth = scroller.scrollWidth - scroller.clientWidth;
  const maxThumbLeft = Math.max(0, trackWidth - thumbWidth);
  const thumbLeft = scrollableWidth > 0 ? (scroller.scrollLeft / scrollableWidth) * maxThumbLeft : 0;

  thumb.style.width = `${thumbWidth}px`;
  thumb.style.transform = `translateX(${thumbLeft}px)`;
}

function scrollTable(direction: 'left' | 'right') {
  const scroller = scrollerRef.value;

  if (!scroller) {
    return;
  }

  scroller.scrollLeft += direction === 'left' ? -40 : 40;
  updateScrollState();
}

function handleTrackClick(event: MouseEvent) {
  const scroller = scrollerRef.value;
  const thumb = thumbRef.value;

  if (!scroller || !thumb) {
    return;
  }

  const thumbRect = thumb.getBoundingClientRect();
  const direction = event.clientX > thumbRect.right ? 1 : -1;

  scroller.scrollLeft += direction * scroller.clientWidth * 0.95;
  updateScrollState();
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
      @scroll="updateScrollState"
    >
      <table
        ref="tableRef"
        class="se-table__table"
        :aria-label="ariaLabel"
        :aria-rowcount="rowCount"
      >
        <caption
          v-if="caption"
          class="se-table__caption"
          :class="{ 'se-table__caption--hidden': captionDisplay === 'hidden' }"
        >
          {{ caption }}
          <span v-if="captionDescription" class="visually-hidden">{{ captionDescription }}</span>
        </caption>
        <slot />
      </table>
      <div class="se-table__shadow se-table__shadow--left" :data-visible="showLeftShadow" />
      <div class="se-table__shadow se-table__shadow--right" :data-visible="showRightShadow" />
    </div>
    <div v-if="hasHorizontalScroll" class="se-table__scroll-controls" aria-hidden="true">
      <button
        class="se-table__scroll-button"
        tabindex="-1"
        type="button"
        @click="scrollTable('left')"
      >
        <AgdsIcon name="chevron-left" size="sm" />
      </button>
      <div ref="trackRef" class="se-table__scroll-track" tabindex="-1" @click="handleTrackClick">
        <button ref="thumbRef" class="se-table__scroll-thumb" tabindex="-1" type="button" />
      </div>
      <button
        class="se-table__scroll-button"
        tabindex="-1"
        type="button"
        @click="scrollTable('right')"
      >
        <AgdsIcon name="chevron-right" size="sm" />
      </button>
    </div>
  </div>
</template>
