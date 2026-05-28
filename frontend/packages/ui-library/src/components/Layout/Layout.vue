<script setup lang="ts">
withDefaults(
  defineProps<{
    mainId?: string;
    skipLinkLabel?: string;
  }>(),
  {
    mainId: 'main-content',
    skipLinkLabel: 'Skip to main content',
  },
);
</script>

<template>
  <div class="se-layout">
    <a class="se-layout__skip-link" :href="`#${mainId}`">{{ skipLinkLabel }}</a>

    <header class="se-layout__header">
      <div class="se-layout__header-inner">
        <slot name="brand" />
        <nav v-if="$slots.nav" class="se-layout__nav" aria-label="Primary navigation">
          <slot name="nav" />
        </nav>
      </div>
    </header>

    <main :id="mainId" class="se-layout__main">
      <slot />
    </main>

    <footer v-if="$slots.footer" class="se-layout__footer">
      <slot name="footer" />
    </footer>
  </div>
</template>
