<script setup lang="ts">
import type { AgdsIconName } from '@se/ui-assets';
import {
  AgdsDropdownMenu,
  AgdsDropdownMenuButton,
  AgdsDropdownMenuItemLink,
  AgdsDropdownMenuPanel,
} from '../AgdsDropdownMenu';

export type AgdsTableActionMenuItem = {
  label: string;
  href: string;
  icon?: AgdsIconName;
};

withDefaults(
  defineProps<{
    actions: AgdsTableActionMenuItem[];
    buttonLabel: string;
    id?: string;
    label?: string;
  }>(),
  {
    id: undefined,
    label: 'Actions',
  },
);
</script>

<template>
  <AgdsDropdownMenu :id="id" class="se-table__action-menu" placement="bottom-end">
    <AgdsDropdownMenuButton
      :aria-label="buttonLabel"
      class="se-table__action-button"
      size="sm"
      variant="tertiary"
    >
      {{ label }}
    </AgdsDropdownMenuButton>

    <AgdsDropdownMenuPanel>
      <AgdsDropdownMenuItemLink
        v-for="action in actions"
        :key="`${action.href}-${action.label}`"
        :href="action.href"
        :icon="action.icon"
      >
        {{ action.label }}
      </AgdsDropdownMenuItemLink>
    </AgdsDropdownMenuPanel>
  </AgdsDropdownMenu>
</template>
