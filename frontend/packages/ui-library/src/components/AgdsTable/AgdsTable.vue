<script setup lang="ts">
defineProps<{
  caption?: string;
  ariaLabel?: string;
  rowCount?: number;
}>();
</script>

<template>
  <div class="se-table" data-table-scroller>
    <table class="se-table__table" :aria-label="ariaLabel" :aria-rowcount="rowCount">
      <caption v-if="caption" class="se-table__caption">{{ caption }}</caption>
      <slot />
    </table>
  </div>
</template>
