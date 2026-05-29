<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string;
    contextLabel?: string;
    lead?: string;
    requiredText?: string;
  }>(),
  {
    contextLabel: undefined,
    lead: undefined,
    requiredText: undefined,
  },
);
</script>

<template>
  <section class="se-form-page-layout">
    <aside v-if="$slots.progress" class="se-form-page-layout__progress" aria-label="Form progress">
      <slot name="progress" />
    </aside>

    <div class="se-form-page-layout__main">
      <div v-if="$slots.back" class="se-form-page-layout__back">
        <slot name="back" />
      </div>

      <header class="se-form-page-layout__header">
        <p v-if="contextLabel" class="se-form-page-layout__context">{{ contextLabel }}</p>
        <h1 class="se-form-page-layout__title">{{ title }}</h1>
        <p v-if="lead" class="se-form-page-layout__lead">{{ lead }}</p>
        <p v-if="requiredText" class="se-form-page-layout__required">{{ requiredText }}</p>
      </header>

      <div class="se-form-page-layout__content">
        <slot />
      </div>

      <div v-if="$slots.actions" class="se-form-page-layout__actions">
        <slot name="actions" />
      </div>
    </div>
  </section>
</template>
