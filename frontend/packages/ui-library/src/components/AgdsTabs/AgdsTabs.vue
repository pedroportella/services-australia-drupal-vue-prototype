<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import AgdsNotificationBadge from '../AgdsNotificationBadge/AgdsNotificationBadge.vue';

export type AgdsTabItem = {
  id: string;
  label: string;
  count?: number;
};

const props = withDefaults(
  defineProps<{
    tabs: AgdsTabItem[];
    activeTab: string;
    id?: string;
    contained?: boolean;
    label?: string;
  }>(),
  {
    id: 'se-tabs',
    contained: false,
    label: 'Sections',
  },
);

const emit = defineEmits<{
  'update:activeTab': [tabId: string];
}>();

const tabsOrientation = ref<'horizontal' | 'vertical'>('horizontal');
const activeIndex = computed(() => Math.max(props.tabs.findIndex((tab) => tab.id === props.activeTab), 0));

function getTabsOrientation() {
  if (typeof window === 'undefined') {
    return 'horizontal';
  }

  return window.innerWidth >= 576 ? 'horizontal' : 'vertical';
}

function updateTabsOrientation() {
  tabsOrientation.value = getTabsOrientation();
}

onMounted(() => {
  updateTabsOrientation();
  window.addEventListener('resize', updateTabsOrientation);
});

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateTabsOrientation);
  }
});

function tabButtonId(tabId: string) {
  return `${props.id}-${tabId}-tab`;
}

function tabPanelId(tabId: string) {
  return `${props.id}-${tabId}-panel`;
}

function tabAccessibleName(tab: AgdsTabItem) {
  return typeof tab.count === 'number' ? `${tab.label} ${tab.count}` : tab.label;
}

function selectTab(tabId: string) {
  emit('update:activeTab', tabId);
}

function focusTab(index: number) {
  const tab = props.tabs[index];

  if (!tab) {
    return;
  }

  selectTab(tab.id);
  requestAnimationFrame(() => {
    document.getElementById(tabButtonId(tab.id))?.focus();
  });
}

function handleKeydown(event: KeyboardEvent) {
  const isHorizontalMove =
    tabsOrientation.value === 'horizontal' && ['ArrowLeft', 'ArrowRight'].includes(event.key);
  const isVerticalMove = tabsOrientation.value === 'vertical' && ['ArrowUp', 'ArrowDown'].includes(event.key);

  if (!isHorizontalMove && !isVerticalMove && !['Home', 'End'].includes(event.key)) {
    return;
  }

  event.preventDefault();

  if (event.key === 'Home') {
    focusTab(0);
    return;
  }

  if (event.key === 'End') {
    focusTab(props.tabs.length - 1);
    return;
  }

  const offset = ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1;
  const nextIndex = (activeIndex.value + offset + props.tabs.length) % props.tabs.length;
  focusTab(nextIndex);
}
</script>

<template>
  <div class="se-tabs" :class="{ 'se-tabs--contained': contained }">
    <div
      class="se-tabs__list"
      role="tablist"
      :aria-orientation="tabsOrientation"
      :aria-label="label"
    >
      <button
        v-for="tab in tabs"
        :id="tabButtonId(tab.id)"
        :key="tab.id"
        class="se-tabs__tab"
        type="button"
        role="tab"
        :aria-label="tabAccessibleName(tab)"
        :aria-selected="tab.id === activeTab"
        :aria-controls="tabPanelId(tab.id)"
        :tabindex="tab.id === activeTab ? 0 : -1"
        @click="selectTab(tab.id)"
        @keydown="handleKeydown"
      >
        <span class="se-tabs__tab-content">
          <span class="se-tabs__tab-label">{{ tab.label }}</span>
          <AgdsNotificationBadge
            v-if="typeof tab.count === 'number'"
            :value="tab.count"
            tone="action"
            aria-hidden="true"
          />
        </span>
      </button>
    </div>

    <slot />
  </div>
</template>
