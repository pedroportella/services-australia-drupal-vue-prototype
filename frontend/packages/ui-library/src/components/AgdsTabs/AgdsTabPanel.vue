<script setup lang="ts">
const props = defineProps<{
  tabsId: string;
  tabId: string;
  activeTab: string;
}>();

const isActive = () => props.tabId === props.activeTab;
</script>

<template>
  <section
    :id="`${tabsId}-${tabId}-panel`"
    class="se-tabs__panel"
    role="tabpanel"
    :aria-labelledby="`${tabsId}-${tabId}-tab`"
    :tabindex="isActive() ? 0 : -1"
    :hidden="!isActive()"
  >
    <slot />
  </section>
</template>
