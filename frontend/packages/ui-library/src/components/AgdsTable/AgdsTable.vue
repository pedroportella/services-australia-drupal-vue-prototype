<script setup lang="ts">
defineProps<{
  caption?: string;
  ariaLabel?: string;
}>();
</script>

<template>
  <div class="se-table" data-table-scroller>
    <table class="se-table__table" :aria-label="ariaLabel">
      <caption v-if="caption" class="se-table__caption">{{ caption }}</caption>
      <slot />
    </table>
  </div>
</template>
