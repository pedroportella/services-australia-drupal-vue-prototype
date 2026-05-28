<script setup lang="ts">
withDefaults(
  defineProps<{
    heading: string;
    subline?: string;
    href?: string;
    badgeLabel?: string;
    size?: 'md' | 'sm';
  }>(),
  {
    subline: undefined,
    href: undefined,
    badgeLabel: undefined,
    size: 'md',
  },
);
</script>

<template>
  <header class="se-header" :class="`se-header--${size}`">
    <div class="se-header__inner">
      <slot name="brand">
        <component :is="href ? 'a' : 'div'" class="se-header__brand" :href="href">
          <div v-if="$slots.logo" class="se-header__logo">
            <slot name="logo" />
          </div>

          <span v-else class="se-header__logo-mark" aria-hidden="true">SA</span>

          <span class="se-header__text">
            <span class="se-header__heading">
              {{ heading }}
              <span v-if="badgeLabel" class="se-header__badge">{{ badgeLabel }}</span>
            </span>
            <span v-if="subline" class="se-header__subline">{{ subline }}</span>
          </span>
        </component>
      </slot>

      <div v-if="$slots.account" class="se-header__account">
        <slot name="account" />
      </div>
    </div>
  </header>
</template>
