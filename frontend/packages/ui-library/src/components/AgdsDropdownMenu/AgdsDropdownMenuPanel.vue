<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { useAgdsDropdownMenuContext } from './AgdsDropdownMenuContext';

const context = useAgdsDropdownMenuContext('AgdsDropdownMenuPanel');
const panelRef = ref<HTMLElement | null>(null);

function handleDocumentPointerDown(event: PointerEvent) {
  const target = event.target;

  if (!(target instanceof Node) || !context.isMenuOpen.value) {
    return;
  }

  const button = document.getElementById(context.buttonId);

  if (panelRef.value?.contains(target) || button?.contains(target)) {
    return;
  }

  context.closeMenu();
}

function handleKeydown(event: KeyboardEvent) {
  switch (event.key) {
    case 'ArrowDown':
      event.preventDefault();
      context.setActiveItemByOffset(1);
      break;
    case 'ArrowUp':
      event.preventDefault();
      context.setActiveItemByOffset(-1);
      break;
    case 'Home':
      event.preventDefault();
      context.setFirstItemActive();
      break;
    case 'End':
      event.preventDefault();
      context.setLastItemActive();
      break;
    case 'Escape':
      event.preventDefault();
      context.closeMenu();
      break;
    case 'Tab':
      context.closeMenu();
      break;
    case 'Enter':
    case ' ':
      event.preventDefault();
      document.getElementById(context.activeDescendantId.value ?? '')?.click();
      break;
  }
}

watch(context.isMenuOpen, async (isOpen) => {
  if (!isOpen) {
    document.removeEventListener('pointerdown', handleDocumentPointerDown);
    return;
  }

  document.addEventListener('pointerdown', handleDocumentPointerDown);
  await nextTick();
  panelRef.value?.focus({ preventScroll: true });
});

onBeforeUnmount(() => {
  document.removeEventListener('pointerdown', handleDocumentPointerDown);
});
</script>

<template>
  <div v-if="!context.isMenuOpen.value" :id="context.panelId" class="se-dropdown-menu__panel-placeholder" />

  <div
    v-else
    :id="context.panelId"
    ref="panelRef"
    class="se-dropdown-menu__panel"
    :class="`se-dropdown-menu__panel--${context.placement}`"
    role="menu"
    tabindex="-1"
    :aria-labelledby="context.buttonId"
    :aria-activedescendant="context.activeDescendantId.value"
    @keydown="handleKeydown"
  >
    <slot />
  </div>
</template>

