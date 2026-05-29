<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, provide, ref } from 'vue';
import {
  agdsDropdownMenuContextKey,
  type AgdsDropdownMenuItemRegistration,
  type AgdsDropdownMenuPlacement,
} from './AgdsDropdownMenuContext';

const props = withDefaults(
  defineProps<{
    id?: string;
    placement?: AgdsDropdownMenuPlacement;
  }>(),
  {
    id: undefined,
    placement: 'bottom-start',
  },
);

const generatedId = `se-dropdown-${Math.random().toString(36).slice(2, 9)}`;
const menuId = computed(() => props.id ?? generatedId);
const isMenuOpen = ref(false);
const activeDescendantId = ref<string | undefined>();
const items = ref<AgdsDropdownMenuItemRegistration[]>([]);

const buttonId = computed(() => `${menuId.value}-button`);
const panelId = computed(() => `${menuId.value}-panel`);

function focusActiveItem() {
  const item = items.value.find(({ id }) => id === activeDescendantId.value);
  item?.element.scrollIntoView?.({ block: 'nearest' });
}

function setActiveByIndex(index: number) {
  const item = items.value[index];
  activeDescendantId.value = item?.id;
  void nextTick(focusActiveItem);
}

function setFirstItemActive() {
  setActiveByIndex(0);
}

function setLastItemActive() {
  setActiveByIndex(items.value.length - 1);
}

function setActiveItemByOffset(offset: number) {
  if (items.value.length === 0) {
    return;
  }

  const currentIndex = items.value.findIndex(({ id }) => id === activeDescendantId.value);
  const nextIndex = currentIndex === -1 ? 0 : (currentIndex + offset + items.value.length) % items.value.length;
  setActiveByIndex(nextIndex);
}

function registerItem(item: AgdsDropdownMenuItemRegistration) {
  items.value = [...items.value.filter(({ id }) => id !== item.id), item];
}

function unregisterItem(id: string) {
  items.value = items.value.filter((item) => item.id !== id);
}

function openMenu() {
  isMenuOpen.value = true;
}

function closeMenu() {
  isMenuOpen.value = false;
  activeDescendantId.value = undefined;
  void nextTick(() => {
    document.getElementById(buttonId.value)?.focus();
  });
}

function toggleMenu() {
  if (isMenuOpen.value) {
    closeMenu();
    return;
  }

  openMenu();
}

provide(agdsDropdownMenuContextKey, {
  activeDescendantId,
  buttonId: buttonId.value,
  closeMenu,
  isMenuOpen,
  menuId: menuId.value,
  openMenu,
  panelId: panelId.value,
  placement: props.placement,
  registerItem,
  setActiveItemByOffset,
  setFirstItemActive,
  setLastItemActive,
  toggleMenu,
  unregisterItem,
});

onBeforeUnmount(() => {
  items.value = [];
});
</script>

<template>
  <div class="se-dropdown-menu" :class="`se-dropdown-menu--${placement}`">
    <slot :is-menu-open="isMenuOpen" />
  </div>
</template>
