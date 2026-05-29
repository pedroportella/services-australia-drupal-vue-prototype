<script setup lang="ts">
import { computed } from 'vue';

export type AgdsProgressIndicatorStatus = 'todo' | 'started' | 'done' | 'blocked' | 'saved' | 'error';

export type AgdsProgressIndicatorItem = {
  label: string;
  status: AgdsProgressIndicatorStatus;
  href?: string;
  items?: Array<{
    label: string;
    href: string;
  }>;
};

const props = withDefaults(
  defineProps<{
    items: AgdsProgressIndicatorItem[];
    activePath?: string;
    hideSubtitle?: boolean;
    label?: string;
    title?: string;
  }>(),
  {
    activePath: undefined,
    hideSubtitle: false,
    label: 'Progress',
    title: 'Progress',
  },
);

const emit = defineEmits<{
  itemClick: [item: AgdsProgressIndicatorItem];
}>();

const statusLabels: Record<AgdsProgressIndicatorStatus, string> = {
  todo: 'Not started',
  started: 'In progress',
  done: 'Completed',
  blocked: 'Cannot start yet',
  saved: 'Saved',
  error: 'Error',
};

const completedCount = computed(() => props.items.filter((item) => item.status === 'done').length);
const subtitle = computed(() =>
  props.hideSubtitle ? undefined : `${completedCount.value} of ${props.items.length} steps completed`,
);

function isActive(item: AgdsProgressIndicatorItem) {
  const matcher = item.href ?? item.label;
  const matcherWithTrailingSlash = matcher.endsWith('/') ? matcher : `${matcher}/`;
  return props.activePath === matcher || Boolean(props.activePath?.startsWith(matcherWithTrailingSlash));
}

function isSubItemActive(href: string) {
  return props.activePath === href;
}

function statusLabel(status: AgdsProgressIndicatorStatus) {
  return statusLabels[status];
}

function onButtonClick(item: AgdsProgressIndicatorItem) {
  emit('itemClick', item);
}
</script>

<template>
  <nav class="se-progress-indicator" :aria-label="label">
    <details class="se-progress-indicator__mobile">
      <summary class="se-progress-indicator__summary">
        <span class="se-progress-indicator__summary-text">
          <span class="se-progress-indicator__title">{{ title }}</span>
          <span v-if="subtitle" class="se-progress-indicator__subtitle">{{ subtitle }}</span>
        </span>
        <svg
          class="se-progress-indicator__chevron"
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 24 24"
        >
          <path d="M7 10l5 5 5-5" />
        </svg>
      </summary>
      <ol class="se-progress-indicator__list">
        <li
          v-for="item in items"
          :key="item.href ?? item.label"
          class="se-progress-indicator__item"
          :class="{
            'se-progress-indicator__item--active': isActive(item),
            [`se-progress-indicator__item--${item.status}`]: true,
          }"
        >
          <component
            :is="item.href ? 'a' : 'button'"
            class="se-progress-indicator__link"
            :href="item.href"
            :type="item.href ? undefined : 'button'"
            :aria-current="isActive(item) ? 'step' : undefined"
            @click="!item.href && onButtonClick(item)"
          >
            <span class="se-progress-indicator__timeline" aria-hidden="true">
              <span class="se-progress-indicator__marker" />
            </span>
            <span class="se-progress-indicator__content">
              <span class="se-progress-indicator__label">{{ item.label }}</span>
              <span class="se-progress-indicator__status">{{ statusLabel(item.status) }}</span>
            </span>
          </component>
          <ol v-if="isActive(item) && item.items?.length" class="se-progress-indicator__sub-list">
            <li v-for="subItem in item.items" :key="subItem.href" class="se-progress-indicator__sub-item">
              <a
                class="se-progress-indicator__sub-link"
                :href="subItem.href"
                :aria-current="isSubItemActive(subItem.href) ? 'step' : undefined"
              >
                <span class="se-progress-indicator__sub-icon" aria-hidden="true">L</span>
                <span>{{ subItem.label }}</span>
              </a>
            </li>
          </ol>
        </li>
      </ol>
    </details>

    <div class="se-progress-indicator__desktop">
      <h2 class="se-progress-indicator__title">{{ title }}</h2>
      <p v-if="subtitle" class="se-progress-indicator__subtitle">{{ subtitle }}</p>
      <ol class="se-progress-indicator__list">
        <li
          v-for="item in items"
          :key="item.href ?? item.label"
          class="se-progress-indicator__item"
          :class="{
            'se-progress-indicator__item--active': isActive(item),
            [`se-progress-indicator__item--${item.status}`]: true,
          }"
        >
          <component
            :is="item.href ? 'a' : 'button'"
            class="se-progress-indicator__link"
            :href="item.href"
            :type="item.href ? undefined : 'button'"
            :aria-current="isActive(item) ? 'step' : undefined"
            @click="!item.href && onButtonClick(item)"
          >
            <span class="se-progress-indicator__timeline" aria-hidden="true">
              <span class="se-progress-indicator__marker" />
            </span>
            <span class="se-progress-indicator__content">
              <span class="se-progress-indicator__label">{{ item.label }}</span>
              <span class="se-progress-indicator__status">{{ statusLabel(item.status) }}</span>
            </span>
          </component>
          <ol v-if="isActive(item) && item.items?.length" class="se-progress-indicator__sub-list">
            <li v-for="subItem in item.items" :key="subItem.href" class="se-progress-indicator__sub-item">
              <a
                class="se-progress-indicator__sub-link"
                :href="subItem.href"
                :aria-current="isSubItemActive(subItem.href) ? 'step' : undefined"
              >
                <span class="se-progress-indicator__sub-icon" aria-hidden="true">L</span>
                <span>{{ subItem.label }}</span>
              </a>
            </li>
          </ol>
        </li>
      </ol>
    </div>
  </nav>
</template>
