<script setup lang="ts">
import { computed } from 'vue';
import { AgdsIcon, type AgdsIconName } from '@se/ui-assets';

export type AgdsSidebarNavItem = {
  label: string;
  secondaryLabel?: string;
  href?: string;
  icon?: AgdsSidebarNavIconName;
  endLabel?: string;
  endAriaLabel?: string;
  endTone?: 'badge' | 'default';
  items?: AgdsSidebarNavItem[];
};

export type AgdsSidebarNavIconName = Exclude<AgdsIconName, 'chevron-right'>;

export type AgdsSidebarNavGroup = {
  items: AgdsSidebarNavItem[];
  disableGroupPadding?: boolean;
};

const props = withDefaults(
  defineProps<{
    items: AgdsSidebarNavGroup[];
    activePath?: string;
    ariaLabel?: string;
    subLevelVisible?: 'whenActive' | 'always';
  }>(),
  {
    activePath: undefined,
    ariaLabel: 'Application navigation',
    subLevelVisible: 'whenActive',
  },
);

type MatchedNavItem = {
  item: AgdsSidebarNavItem;
  href: string;
};

function normalizePath(path: string) {
  const [pathWithoutQuery] = path.split(/[?#]/);

  if (pathWithoutQuery.length > 1) {
    return pathWithoutQuery.replace(/\/+$/, '');
  }

  return pathWithoutQuery;
}

function collectLinkItems(items: AgdsSidebarNavItem[]): MatchedNavItem[] {
  return items.flatMap((item) => {
    const current = item.href ? [{ item, href: normalizePath(item.href) }] : [];
    const children = item.items ? collectLinkItems(item.items) : [];

    return [...current, ...children];
  });
}

function hasPathBoundaryMatch(activePath: string, href: string) {
  if (href === '/') {
    return activePath === href;
  }

  return activePath === href || activePath.startsWith(`${href}/`);
}

const currentItem = computed(() => {
  if (!props.activePath) {
    return undefined;
  }

  const activePath = normalizePath(props.activePath);
  const linkItems = props.items.flatMap((group) => collectLinkItems(group.items));
  const exactMatch = linkItems.find((item) => item.href === activePath);

  if (exactMatch) {
    return exactMatch.item;
  }

  return linkItems
    .filter((item) => hasPathBoundaryMatch(activePath, item.href))
    .sort((left, right) => right.href.length - left.href.length)[0]?.item;
});

function isCurrentItem(item: AgdsSidebarNavItem) {
  return currentItem.value === item;
}

function isActiveItem(item: AgdsSidebarNavItem): boolean {
  return isCurrentItem(item) || Boolean(item.items?.some((child) => isActiveItem(child)));
}

function shouldShowSubItems(item: AgdsSidebarNavItem) {
  if (!item.items?.length) {
    return false;
  }

  return props.subLevelVisible === 'always' || isActiveItem(item);
}

function getExpandedLabel(item: AgdsSidebarNavItem) {
  if (!item.items?.length || props.subLevelVisible === 'always') {
    return undefined;
  }

  return `${item.label}, has ${shouldShowSubItems(item) ? 'expanded sub links' : 'sub links'}`;
}
</script>

<template>
  <nav class="se-sidebar-nav" :aria-label="ariaLabel">
    <ul class="se-sidebar-nav__groups">
      <li
        v-for="(group, groupIndex) in items"
        :key="groupIndex"
        class="se-sidebar-nav__group"
        :class="{ 'se-sidebar-nav__group--flush': group.disableGroupPadding }"
      >
        <ul class="se-sidebar-nav__list">
          <li
            v-for="item in group.items"
            :key="item.href ?? item.label"
            class="se-sidebar-nav__item"
            :class="{ 'se-sidebar-nav__item--active': isActiveItem(item) }"
          >
            <a
              v-if="item.href"
              class="se-sidebar-nav__link"
              :class="{ 'se-sidebar-nav__link--current': isCurrentItem(item) }"
              :href="item.href"
              :aria-current="isCurrentItem(item) ? 'page' : undefined"
              :aria-label="getExpandedLabel(item)"
            >
              <AgdsIcon v-if="item.icon" class="se-sidebar-nav__icon" :name="item.icon" />
              <span class="se-sidebar-nav__label">
                <span>{{ item.label }}</span>
                <span v-if="item.secondaryLabel" class="se-sidebar-nav__secondary-label">
                  {{ item.secondaryLabel }}
                </span>
              </span>
              <span
                v-if="item.endLabel"
                class="se-sidebar-nav__end"
                :class="{ 'se-sidebar-nav__end--badge': item.endTone === 'badge' }"
                :aria-label="item.endAriaLabel"
              >
                {{ item.endLabel }}
              </span>
              <AgdsIcon
                v-if="item.items?.length && subLevelVisible !== 'always'"
                class="se-sidebar-nav__chevron"
                name="chevron-right"
                size="sm"
              />
            </a>

            <span v-else class="se-sidebar-nav__text">
              <AgdsIcon v-if="item.icon" class="se-sidebar-nav__icon" :name="item.icon" />
              <span class="se-sidebar-nav__label">
                <span>{{ item.label }}</span>
                <span v-if="item.secondaryLabel" class="se-sidebar-nav__secondary-label">
                  {{ item.secondaryLabel }}
                </span>
              </span>
              <span
                v-if="item.endLabel"
                class="se-sidebar-nav__end"
                :class="{ 'se-sidebar-nav__end--badge': item.endTone === 'badge' }"
                :aria-label="item.endAriaLabel"
              >
                {{ item.endLabel }}
              </span>
            </span>

            <ul v-if="shouldShowSubItems(item)" class="se-sidebar-nav__sub-list">
              <li
                v-for="child in item.items"
                :key="child.href ?? child.label"
                class="se-sidebar-nav__sub-item"
              >
                <a
                  v-if="child.href"
                  class="se-sidebar-nav__link se-sidebar-nav__link--sub"
                  :class="{ 'se-sidebar-nav__link--current': isCurrentItem(child) }"
                  :href="child.href"
                  :aria-current="isCurrentItem(child) ? 'page' : undefined"
                >
                  <span class="se-sidebar-nav__dash" aria-hidden="true">-</span>
                  <span class="se-sidebar-nav__label">
                    <span>{{ child.label }}</span>
                    <span v-if="child.secondaryLabel" class="se-sidebar-nav__secondary-label">
                      {{ child.secondaryLabel }}
                    </span>
                  </span>
                  <span
                    v-if="child.endLabel"
                    class="se-sidebar-nav__end"
                    :class="{ 'se-sidebar-nav__end--badge': child.endTone === 'badge' }"
                    :aria-label="child.endAriaLabel"
                  >
                    {{ child.endLabel }}
                  </span>
                </a>

                <span v-else class="se-sidebar-nav__text se-sidebar-nav__text--sub">
                  <span class="se-sidebar-nav__dash" aria-hidden="true">-</span>
                  <span class="se-sidebar-nav__label">
                    <span>{{ child.label }}</span>
                    <span v-if="child.secondaryLabel" class="se-sidebar-nav__secondary-label">
                      {{ child.secondaryLabel }}
                    </span>
                  </span>
                  <span
                    v-if="child.endLabel"
                    class="se-sidebar-nav__end"
                    :class="{ 'se-sidebar-nav__end--badge': child.endTone === 'badge' }"
                    :aria-label="child.endAriaLabel"
                  >
                    {{ child.endLabel }}
                  </span>
                </span>
              </li>
            </ul>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>
