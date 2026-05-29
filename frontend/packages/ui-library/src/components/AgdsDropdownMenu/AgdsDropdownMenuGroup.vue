<script setup lang="ts">
const props = defineProps<{
  label: string;
}>();

const groupId = `se-dropdown-group-${Math.random().toString(36).slice(2, 9)}`;
</script>

<template>
  <div class="se-dropdown-menu__group" role="group" :aria-labelledby="groupId">
    <span :id="groupId" class="se-dropdown-menu__group-label">{{ props.label }}</span>
    <slot />
  </div>
</template>

