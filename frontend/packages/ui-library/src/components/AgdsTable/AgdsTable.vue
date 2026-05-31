<script setup lang="ts">
import { useId } from 'vue';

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
</script>

<template>
  <div class="se-table">
    <p :id="scrollHintId" class="se-table__scroll-hint">{{ props.scrollHint }}</p>
    <div
      class="se-table__scroller"
      data-table-scroller
      role="region"
      tabindex="0"
      :aria-label="ariaLabel ? `${ariaLabel} table` : 'Table'"
      :aria-describedby="scrollHintId"
    >
      <table class="se-table__table" :aria-label="ariaLabel" :aria-rowcount="rowCount">
        <caption v-if="caption" class="se-table__caption">
          {{ caption }}
          <span v-if="captionDescription" class="visually-hidden">{{ captionDescription }}</span>
        </caption>
        <slot />
      </table>
    </div>
  </div>
</template>
