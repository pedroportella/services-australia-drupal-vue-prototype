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
  AgdsDropdownMenuItemRadio,
  AgdsDropdownMenuPanel,
  AgdsFooter,
  AppLayout,
  AgdsSidebarNav,
} from '@se/ui-library';
import { ServicesAustraliaLogo } from '@se/ui-assets';
import { getRuntimeConfig } from '@se/services';
import { DASHBOARD_ACCOUNT, DASHBOARD_FOOTER_LINKS, DASHBOARD_NAVIGATION_GROUPS } from '@se/utils';

const route = useRoute();
const focusMode = computed(() => route.meta.focusMode === true);
const runtimeConfig = getRuntimeConfig();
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
          <span v-if="runtimeConfig.mockApi" class="se-header__badge">{{ runtimeConfig.environmentLabel }}</span>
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
          <AgdsDropdownMenuGroup label="Service profiles">
            <AgdsDropdownMenuItemRadio
              checked
              :secondary-text="DASHBOARD_ACCOUNT.serviceProfileId"
            >
              {{ DASHBOARD_ACCOUNT.serviceProfileName }}
            </AgdsDropdownMenuItemRadio>
            <AgdsDropdownMenuItemRadio :checked="false" secondary-text="Linked profile">
              Personal services
            </AgdsDropdownMenuItemRadio>
          </AgdsDropdownMenuGroup>

          <AgdsDropdownMenuDivider />

          <AgdsDropdownMenuGroup label="My account">
            <AgdsDropdownMenuItemLink href="/account" icon="account">
              Profile
            </AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItemLink href="/messages" icon="messages">
              Messages
            </AgdsDropdownMenuItemLink>
            <AgdsDropdownMenuItemLink href="/account-settings" icon="settings">
              Account settings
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
