<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import {
  AgdsAvatar,
  AgdsDropdownMenu,
  AgdsDropdownMenuButton,
  AgdsDropdownMenuDivider,
  AgdsDropdownMenuGroup,
  AgdsDropdownMenuItemLink,
  AgdsDropdownMenuPanel,
  AgdsFooter,
  AppLayout,
  AgdsSidebarNav,
} from '@se/ui-library';
import { ServicesAustraliaLogo } from '@se/ui-assets';
import { DASHBOARD_ACCOUNT, DASHBOARD_FOOTER_LINKS, DASHBOARD_NAVIGATION_GROUPS } from '@se/utils';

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
      <RouterLink class="se-app-layout__brand-link" to="/">
        <ServicesAustraliaLogo class="se-app-layout__brand-logo" />
        <span class="se-app-layout__brand-divider" aria-hidden="true" />
        <span class="se-app-layout__brand-text">
          <span class="se-app-layout__brand-heading">Citizen Service Record</span>
          <span class="se-app-layout__brand-subline">Access service records from one place</span>
        </span>
      </RouterLink>
    </template>

    <template v-if="!focusMode" #account>
      <AgdsDropdownMenu placement="bottom-end">
        <AgdsDropdownMenuButton
          class="se-app-layout__account-button"
          :aria-label="`Account menu for ${DASHBOARD_ACCOUNT.displayName}`"
        >
          <AgdsAvatar
            class="se-app-layout__account-avatar"
            :name="DASHBOARD_ACCOUNT.displayName"
            tone="action"
            size="lg"
            :aria-hidden="true"
          />
          <span class="se-app-layout__account-summary">
            <span class="se-app-layout__account-name">{{ DASHBOARD_ACCOUNT.displayName }}</span>
            <span class="se-app-layout__account-label">{{ DASHBOARD_ACCOUNT.serviceProfileName }}</span>
          </span>
        </AgdsDropdownMenuButton>

        <AgdsDropdownMenuPanel>
          <AgdsDropdownMenuGroup label="Service profile">
            <AgdsDropdownMenuItemLink href="/" icon="dashboard">
              {{ DASHBOARD_ACCOUNT.serviceProfileName }}
              <template #end>
                <span class="se-app-layout__account-menu-meta">{{ DASHBOARD_ACCOUNT.serviceProfileId }}</span>
              </template>
            </AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItemLink href="/account" icon="account">
              Switch profile
            </AgdsDropdownMenuItemLink>
          </AgdsDropdownMenuGroup>

          <AgdsDropdownMenuDivider />

          <AgdsDropdownMenuGroup label="Account">
            <AgdsDropdownMenuItemLink href="/messages" icon="messages">
              Messages
              <template #end>
                <span class="se-app-layout__account-menu-badge" aria-label="3 unread messages">3</span>
              </template>
            </AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItemLink href="/account-settings" icon="settings">
              Account settings
            </AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItemLink href="/help" icon="help">
              Help
            </AgdsDropdownMenuItemLink>
          </AgdsDropdownMenuGroup>

          <AgdsDropdownMenuDivider />

          <AgdsDropdownMenuItemLink href="/sign-out" icon="sign-out">
            Sign out
          </AgdsDropdownMenuItemLink>
        </AgdsDropdownMenuPanel>
      </AgdsDropdownMenu>
    </template>

    <template #sidebar>
      <AgdsSidebarNav :items="DASHBOARD_NAVIGATION_GROUPS" :active-path="route.path" />
    </template>

    <RouterView />

    <template #footer>
      <AgdsFooter variant="app" :links="DASHBOARD_FOOTER_LINKS" />
    </template>
  </AppLayout>
</template>
