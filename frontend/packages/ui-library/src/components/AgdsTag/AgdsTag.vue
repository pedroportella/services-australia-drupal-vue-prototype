<script setup lang="ts">
defineProps<{
  href?: string;
}>();
</script>

<template>
  <span class="se-tag">
    <a v-if="href" class="se-tag__link" :href="href">
      <slot />
    </a>
    <span v-else>
      <slot />
    </span>
  </span>
</template>
