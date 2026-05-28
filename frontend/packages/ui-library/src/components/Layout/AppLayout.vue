<script setup lang="ts">
withDefaults(
  defineProps<{
    heading: string;
    subline?: string;
    mainId?: string;
    skipLinkLabel?: string;
    sidebarLabel?: string;
    focusMode?: boolean;
  }>(),
  {
    subline: undefined,
    mainId: 'main-content',
    skipLinkLabel: 'Skip to main content',
    sidebarLabel: 'Application navigation',
    focusMode: false,
  },
);
</script>

<template>
  <div class="se-app-layout" :class="{ 'se-app-layout--focus-mode': focusMode }">
    <a class="se-app-layout__skip-link" :href="`#${mainId}`">{{ skipLinkLabel }}</a>

    <header class="se-app-layout__header">
      <div class="se-app-layout__header-inner">
        <div class="se-app-layout__brand">
          <slot name="brand">
            <p class="se-app-layout__heading">{{ heading }}</p>
            <p v-if="subline" class="se-app-layout__subline">{{ subline }}</p>
          </slot>
        </div>

        <div v-if="$slots.account" class="se-app-layout__account">
          <slot name="account" />
        </div>
      </div>
    </header>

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

    <footer v-if="$slots.footer" class="se-app-layout__footer">
      <slot name="footer" />
    </footer>
  </div>
</template>
