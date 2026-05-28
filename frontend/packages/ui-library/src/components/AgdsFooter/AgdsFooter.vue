<script setup lang="ts">
export type AgdsFooterLink = {
  href: string;
  label: string;
};

withDefaults(
  defineProps<{
    links?: AgdsFooterLink[];
    acknowledgement?: string;
    copyright?: string;
    tone?: 'dark' | 'light';
  }>(),
  {
    links: () => [],
    acknowledgement:
      'We acknowledge the traditional owners of country throughout Australia and recognise their continuing connection to land, waters and culture. We pay our respects to their Elders past, present and emerging.',
    copyright: '© 2026 Services Australia',
    tone: 'dark',
  },
);
</script>

<template>
  <footer class="se-footer" :class="`se-footer--${tone}`">
    <div class="se-footer__inner">
      <nav v-if="links.length" class="se-footer__nav" aria-label="footer">
        <ul class="se-footer__link-list">
          <li v-for="link in links" :key="link.href">
            <a class="se-footer__link" :href="link.href">{{ link.label }}</a>
          </li>
        </ul>
      </nav>

      <hr class="se-footer__divider" aria-hidden="true">

      <p class="se-footer__text">{{ acknowledgement }}</p>
      <p class="se-footer__text">{{ copyright }}</p>

      <slot />
    </div>
  </footer>
</template>
