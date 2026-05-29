<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { AgdsFooter, AppLayout, AgdsSidebarNav } from '@se/ui-library';
import { DASHBOARD_ACCOUNT, DASHBOARD_FOOTER_LINKS, DASHBOARD_NAVIGATION_ITEMS } from '@se/utils';

const route = useRoute();
const focusMode = computed(() => route.meta.focusMode === true);
const sidebarNavGroups = computed(() => [{ items: DASHBOARD_NAVIGATION_ITEMS }]);
</script>

<template>
  <AppLayout
    heading="Citizen Service Record"
    subline="Service portal"
    :focus-mode="focusMode"
  >
    <template #brand>
      <RouterLink class="se-app-layout__brand-link" to="/">
        <span class="se-app-layout__brand-mark" aria-hidden="true">SA</span>
        <span class="se-app-layout__brand-text">
          <span class="se-app-layout__brand-heading">Citizen Service Record</span>
          <span class="se-app-layout__brand-subline">Service portal</span>
        </span>
      </RouterLink>
    </template>

    <template v-if="!focusMode" #account>
      <button
        class="se-app-layout__account-button"
        type="button"
        aria-haspopup="menu"
        aria-expanded="false"
        :aria-label="`Account menu for ${DASHBOARD_ACCOUNT.displayName}. Account switching is not available in this prototype.`"
      >
        <span class="se-app-layout__account-summary">
          <span class="se-app-layout__account-name">{{ DASHBOARD_ACCOUNT.displayName }}</span>
          <span class="se-app-layout__account-label">{{ DASHBOARD_ACCOUNT.contextLabel }}</span>
        </span>
        <span class="se-app-layout__account-avatar" aria-hidden="true">{{ DASHBOARD_ACCOUNT.initials }}</span>
      </button>
    </template>

    <template #sidebar>
      <AgdsSidebarNav :items="sidebarNavGroups" :active-path="route.path" />
    </template>

    <RouterView />

    <template #footer>
      <AgdsFooter :links="DASHBOARD_FOOTER_LINKS" :tone="focusMode ? 'light' : 'dark'" />
    </template>
  </AppLayout>
</template>
