<script setup lang="ts">
defineProps<{
  steps: string[];
  currentStep: number;
  label: string;
}>();
</script>

<template>
  <ol class="se-progress-nav" :aria-label="label">
    <li
      v-for="(step, index) in steps"
      :key="step"
      class="se-progress-nav__item"
      :class="{
        'se-progress-nav__item--active': index === currentStep,
        'se-progress-nav__item--complete': index < currentStep,
      }"
    >
      <span class="se-progress-nav__number">{{ index + 1 }}</span>
      <span>{{ step }}</span>
    </li>
  </ol>
</template>
