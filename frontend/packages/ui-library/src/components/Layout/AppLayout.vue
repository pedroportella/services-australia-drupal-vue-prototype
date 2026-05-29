<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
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

const mobileMenuButton = ref<HTMLButtonElement | null>(null);
const mobileDrawerPanel = ref<HTMLElement | null>(null);
const isMobileMenuOpen = ref(false);
const mobileSidebarId = 'mobile-app-navigation';
const focusableSelector = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function openMobileMenu() {
  isMobileMenuOpen.value = true;
}

function closeMobileMenu() {
  isMobileMenuOpen.value = false;
}

function handleMobileSidebarClick(event: MouseEvent) {
  const target = event.target;

  if (target instanceof Element && target.closest('a, button')) {
    closeMobileMenu();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (!isMobileMenuOpen.value) {
    return;
  }

  if (event.key === 'Escape') {
    event.preventDefault();
    closeMobileMenu();
    return;
  }

  if (event.key !== 'Tab') {
    return;
  }

  const focusableElements = Array.from(
    mobileDrawerPanel.value?.querySelectorAll<HTMLElement>(focusableSelector) ?? [],
  ).filter((element) => !element.hasAttribute('hidden') && element.getAttribute('aria-hidden') !== 'true');

  if (focusableElements.length === 0) {
    event.preventDefault();
    mobileDrawerPanel.value?.focus();
    return;
  }

  const firstElement = focusableElements[0];
  const lastElement = focusableElements.at(-1);

  if (!lastElement) {
    return;
  }

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  }

  if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
}

watch(isMobileMenuOpen, async (isOpen) => {
  document.body.classList.toggle('se-app-layout-mobile-nav-open', isOpen);

  if (isOpen) {
    window.addEventListener('keydown', handleKeydown);
    await nextTick();
    document.querySelector<HTMLElement>(`#${mobileSidebarId} .se-app-layout__drawer-close`)?.focus();
    return;
  }

  window.removeEventListener('keydown', handleKeydown);
  mobileMenuButton.value?.focus();
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown);
  document.body.classList.remove('se-app-layout-mobile-nav-open');
});
</script>

<template>
  <div class="se-app-layout" :class="{ 'se-app-layout--focus-mode': focusMode }">
    <a class="se-app-layout__skip-link" :href="`#${mainId}`">{{ skipLinkLabel }}</a>

    <div class="se-app-layout__header">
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
          <div class="se-app-layout__header-actions">
            <slot name="account" />
          </div>
        </template>
      </AgdsHeader>

      <div
        v-if="$slots.account || ($slots.sidebar && !focusMode)"
        class="se-app-layout__mobile-nav"
      >
        <button
          v-if="$slots.sidebar && !focusMode"
          ref="mobileMenuButton"
          class="se-app-layout__menu-button"
          type="button"
          aria-haspopup="dialog"
          :aria-expanded="isMobileMenuOpen"
          :aria-controls="mobileSidebarId"
          @click="openMobileMenu"
        >
          <span class="se-app-layout__menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>Menu</span>
        </button>

        <div v-if="$slots.account" class="se-app-layout__mobile-account">
          <slot name="account" />
        </div>
      </div>
    </div>

    <div
      v-if="$slots.sidebar && !focusMode && isMobileMenuOpen"
      class="se-app-layout__drawer"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="`${mobileSidebarId}-heading`"
    >
      <button
        class="se-app-layout__drawer-backdrop"
        type="button"
        aria-label="Close menu"
        @click="closeMobileMenu"
      />

      <aside
        :id="mobileSidebarId"
        ref="mobileDrawerPanel"
        class="se-app-layout__drawer-panel"
        :aria-label="sidebarLabel"
        tabindex="-1"
        @click="handleMobileSidebarClick"
      >
        <div class="se-app-layout__drawer-header">
          <h2 :id="`${mobileSidebarId}-heading`" class="se-app-layout__drawer-title">Menu</h2>
          <button class="se-app-layout__drawer-close" type="button" @click="closeMobileMenu">
            Close
          </button>
        </div>

        <slot name="sidebar" />
      </aside>
    </div>

    <aside
      v-if="$slots.sidebar && !focusMode"
      class="se-app-layout__sidebar"
      :aria-label="sidebarLabel"
    >
      <slot name="sidebar" />
    </aside>

    <div class="se-app-layout__content">
      <main :id="mainId" class="se-app-layout__main">
        <slot />
      </main>

      <div v-if="$slots.footer" class="se-app-layout__footer">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
