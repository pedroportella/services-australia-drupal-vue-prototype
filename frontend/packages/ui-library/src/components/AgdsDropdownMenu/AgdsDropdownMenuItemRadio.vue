<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useAgdsDropdownMenuContext } from './AgdsDropdownMenuContext';

const props = withDefaults(
  defineProps<{
    checked: boolean;
    id?: string;
    secondaryText?: string;
  }>(),
  {
    id: undefined,
    secondaryText: undefined,
  },
);

const emit = defineEmits<{
  click: [event: MouseEvent];
}>();

const context = useAgdsDropdownMenuContext('AgdsDropdownMenuItemRadio');
const itemRef = ref<HTMLDivElement | null>(null);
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
  <div
    :id="itemId"
    ref="itemRef"
    class="se-dropdown-menu__item se-dropdown-menu__item--radio"
    :class="{
      'se-dropdown-menu__item--active': isActive,
      'se-dropdown-menu__item--checked': checked,
    }"
    role="menuitemradio"
    :aria-checked="checked"
    tabindex="-1"
    @click="handleClick"
  >
    <div class="se-dropdown-menu__radio-content">
      <span class="se-dropdown-menu__radio-label">
        <slot />
      </span>
      <span v-if="secondaryText" class="se-dropdown-menu__radio-secondary">{{ secondaryText }}</span>
    </div>
    <div class="se-dropdown-menu__item-end">
      <slot name="end" />
    </div>
  </div>
</template>
