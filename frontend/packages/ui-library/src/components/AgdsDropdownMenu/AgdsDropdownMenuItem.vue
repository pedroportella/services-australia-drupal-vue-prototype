<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { AgdsIcon, type AgdsIconName } from '@se/ui-assets';
import { useAgdsDropdownMenuContext } from './AgdsDropdownMenuContext';

const props = withDefaults(
  defineProps<{
    id?: string;
    icon?: AgdsIconName;
  }>(),
  {
    id: undefined,
    icon: undefined,
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const context = useAgdsDropdownMenuContext('AgdsDropdownMenuItem');
const itemRef = ref<HTMLButtonElement | null>(null);
const itemId = props.id ?? `${context.menuId}-item-${Math.random().toString(36).slice(2, 9)}`;
const isActive = computed(() => context.activeDescendantId.value === itemId);

function handleClick(event: MouseEvent) {
  emit('click', event);
  context.closeMenu();
}

onMounted(() => {
  if (itemRef.value) {
    context.registerItem({ id: itemId, element: itemRef.value });
  }
});

onBeforeUnmount(() => {
  context.unregisterItem(itemId);
});
</script>

<template>
  <button
    :id="itemId"
    ref="itemRef"
    class="se-dropdown-menu__item"
    :class="{ 'se-dropdown-menu__item--active': isActive }"
    type="button"
    role="menuitem"
    tabindex="-1"
    @click="handleClick"
  >
    <span class="se-dropdown-menu__item-main">
      <AgdsIcon
        v-if="icon"
        class="se-dropdown-menu__item-icon"
        :name="icon"
        size="sm"
      />
      <span class="se-dropdown-menu__item-label">
        <slot />
      </span>
    </span>
    <span v-if="$slots.end" class="se-dropdown-menu__item-end">
      <slot name="end" />
    </span>
  </button>
</template>
