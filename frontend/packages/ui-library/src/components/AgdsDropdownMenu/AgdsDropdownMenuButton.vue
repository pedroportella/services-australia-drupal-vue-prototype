<script setup lang="ts">
import { nextTick } from 'vue';
import AgdsButton from '../AgdsButton/AgdsButton.vue';
import { useAgdsDropdownMenuContext } from './AgdsDropdownMenuContext';

withDefaults(
  defineProps<{
    ariaLabel?: string;
    variant?: 'primary' | 'secondary' | 'tertiary' | 'text';
    size?: 'sm' | 'md';
  }>(),
  {
    ariaLabel: undefined,
    variant: 'text',
    size: 'md',
  },
);

const context = useAgdsDropdownMenuContext('AgdsDropdownMenuButton');

async function handleClick() {
  context.toggleMenu();
  await nextTick();
}

async function handleKeydown(event: KeyboardEvent) {
  if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
    return;
  }

  event.preventDefault();
  context.openMenu();
  await nextTick();

  if (event.key === 'ArrowUp') {
    context.setLastItemActive();
    return;
  }

  context.setFirstItemActive();
}
</script>

<template>
  <AgdsButton
    :id="context.buttonId"
    class="se-dropdown-menu__button"
    :variant="variant"
    :size="size"
    icon-after="chevron-down"
    :aria-controls="context.panelId"
    aria-haspopup="menu"
    :aria-expanded="context.isMenuOpen.value ? 'true' : 'false'"
    :aria-label="ariaLabel"
    type="button"
    @click="handleClick"
    @keydown="handleKeydown"
  >
    <slot />
  </AgdsButton>
</template>

