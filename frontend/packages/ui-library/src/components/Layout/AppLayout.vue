<script setup lang="ts">
import AgdsHeader from '../AgdsHeader/AgdsHeader.vue';

withDefaults(
  defineProps<{
    heading: string;
    subline?: string;
    mainId?: string;
    skipLinkLabel?: string;
    sidebarLabel?: string;
    focusMode?: boolean;
    headerBadgeLabel?: string;
    headerSize?: 'md' | 'sm';
  }>(),
  {
    subline: undefined,
    mainId: 'main-content',
    skipLinkLabel: 'Skip to main content',
    sidebarLabel: 'Application navigation',
    focusMode: false,
    headerBadgeLabel: undefined,
    headerSize: 'sm',
  },
);
</script>

<template>
  <div class="se-app-layout" :class="{ 'se-app-layout--focus-mode': focusMode }">
    <a class="se-app-layout__skip-link" :href="`#${mainId}`">{{ skipLinkLabel }}</a>

    <AgdsHeader
      :heading="heading"
      :subline="subline"
      :badge-label="headerBadgeLabel"
      :size="headerSize"
    >
      <template v-if="$slots.brand" #brand>
        <slot name="brand" />
      </template>

      <template v-if="$slots.account" #account>
        <slot name="account" />
      </template>
    </AgdsHeader>

    <div class="se-app-layout__body">
      <aside
        v-if="$slots.sidebar && !focusMode"
        class="se-app-layout__sidebar"
        :aria-label="sidebarLabel"
      >
        <slot name="sidebar" />
      </aside>

      <main :id="mainId" class="se-app-layout__main">
        <slot />
      </main>
    </div>

    <div v-if="$slots.footer" class="se-app-layout__footer">
      <slot name="footer" />
    </div>
  </div>
</template>
