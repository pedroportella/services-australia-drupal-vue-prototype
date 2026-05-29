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

function iconStatus(status: AgdsProgressIndicatorStatus) {
  if (status === 'done' || status === 'saved') {
    return 'done';
  }

  if (status === 'started') {
    return 'started';
  }

  if (status === 'blocked') {
    return 'blocked';
  }

  if (status === 'error') {
    return 'error';
  }

  return 'todo';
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
              <span class="se-progress-indicator__marker">
                <svg
                  class="se-progress-indicator__icon"
                  clip-rule="evenodd"
                  fill-rule="evenodd"
                  focusable="false"
                  height="24"
                  role="img"
                  viewBox="0 0 24 24"
                  width="24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <template v-if="iconStatus(item.status) === 'done'">
                    <path
                      d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Zm5.707-13.293a1 1 0 0 0-1.414-1.414L10 14.586l-2.293-2.293a1 1 0 0 0-1.414 1.414l3 3a1 1 0 0 0 1.414 0l7-7Z"
                      fill="currentColor"
                      stroke="none"
                    />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'started'">
                    <path
                      d="M6.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
                      fill="currentColor"
                      stroke="none"
                    />
                    <path d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z" />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'blocked'">
                    <path d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10ZM7 12h10" />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'error'">
                    <path d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Z" />
                    <path d="M12 6v8M12 18h.01" />
                  </template>
                  <template v-else>
                    <path
                      d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z"
                      stroke-dasharray="4 4"
                    />
                  </template>
                </svg>
              </span>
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
              <span class="se-progress-indicator__marker">
                <svg
                  class="se-progress-indicator__icon"
                  clip-rule="evenodd"
                  fill-rule="evenodd"
                  focusable="false"
                  height="24"
                  role="img"
                  viewBox="0 0 24 24"
                  width="24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <template v-if="iconStatus(item.status) === 'done'">
                    <path
                      d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Zm5.707-13.293a1 1 0 0 0-1.414-1.414L10 14.586l-2.293-2.293a1 1 0 0 0-1.414 1.414l3 3a1 1 0 0 0 1.414 0l7-7Z"
                      fill="currentColor"
                      stroke="none"
                    />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'started'">
                    <path
                      d="M6.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM12 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3ZM17.5 13.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"
                      fill="currentColor"
                      stroke="none"
                    />
                    <path d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z" />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'blocked'">
                    <path d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10ZM7 12h10" />
                  </template>
                  <template v-else-if="iconStatus(item.status) === 'error'">
                    <path d="M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Z" />
                    <path d="M12 6v8M12 18h.01" />
                  </template>
                  <template v-else>
                    <path
                      d="M22 12c0 5.523-4.477 10-10 10S2 17.523 2 12 6.477 2 12 2s10 4.477 10 10Z"
                      stroke-dasharray="4 4"
                    />
                  </template>
                </svg>
              </span>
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
