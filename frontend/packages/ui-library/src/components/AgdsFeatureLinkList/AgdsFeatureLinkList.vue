<script setup lang="ts">
export type AgdsFeatureLink = {
  label: string;
  href: string;
  description?: string;
  target?: '_blank' | '_self';
};

defineProps<{
  links: AgdsFeatureLink[];
}>();
</script>

<template>
  <ul class="se-feature-link-list">
    <li v-for="link in links" :key="link.href" class="se-feature-link-list__item">
      <div class="se-feature-link-list__inner">
        <div class="se-feature-link-list__content">
          <a class="se-feature-link-list__link" :href="link.href" :target="link.target">
            {{ link.label }}
          </a>
          <p v-if="link.description" class="se-feature-link-list__description">
            {{ link.description }}
          </p>
        </div>
        <span class="se-feature-link-list__arrow" aria-hidden="true">-&gt;</span>
      </div>
    </li>
  </ul>
</template>
