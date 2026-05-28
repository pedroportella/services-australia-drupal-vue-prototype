<script setup lang="ts">
defineProps<{
  items: Array<{
    term: string;
    description: string;
  }>;
}>();
</script>

<template>
  <dl class="se-summary-list">
    <template v-for="item in items" :key="item.term">
      <dt class="se-summary-list__term">{{ item.term }}</dt>
      <dd class="se-summary-list__description">{{ item.description }}</dd>
    </template>
  </dl>
</template>
