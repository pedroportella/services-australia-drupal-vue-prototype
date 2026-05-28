<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { AgdsFooter, AppLayout } from '@se/ui-library';
import { DASHBOARD_ACCOUNT, DASHBOARD_FOOTER_LINKS, DASHBOARD_NAVIGATION_ITEMS } from '@se/utils';

const route = useRoute();
const focusMode = computed(() => route.meta.focusMode === true);
</script>

<template>
  <AppLayout
    heading="Citizen Service Record"
    subline="Service portal"
    :focus-mode="focusMode"
  >
    <template #brand>
      <RouterLink class="se-app-layout__brand-link" to="/">Citizen Service Record</RouterLink>
    </template>

    <template v-if="!focusMode" #account>
      <div class="se-app-layout__account-summary">
        <span class="se-app-layout__account-name">{{ DASHBOARD_ACCOUNT.displayName }}</span>
        <span class="se-app-layout__account-label">{{ DASHBOARD_ACCOUNT.contextLabel }}</span>
      </div>
    </template>

    <template #sidebar>
      <nav class="se-app-layout__sidebar-nav" aria-label="Application navigation">
        <ul class="se-app-layout__nav-list">
          <li v-for="item in DASHBOARD_NAVIGATION_ITEMS" :key="item.href">
            <RouterLink class="se-app-layout__nav-link" :to="item.href">
              {{ item.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </template>

    <RouterView />

    <template #footer>
      <AgdsFooter :links="DASHBOARD_FOOTER_LINKS" :tone="focusMode ? 'light' : 'dark'" />
    </template>
  </AppLayout>
</template>
