<script setup lang="ts">
withDefaults(
  defineProps<{
    tone?: 'info' | 'success' | 'warning' | 'error';
    title?: string;
  }>(),
  {
    tone: 'info',
    title: undefined,
  },
);
</script>

<template>
  <section class="se-alert" :class="`se-alert--${tone}`" :role="tone === 'error' ? 'alert' : 'status'">
    <p v-if="title" class="se-alert__title">{{ title }}</p>
    <div class="se-alert__body">
      <slot />
    </div>
  </section>
</template>
