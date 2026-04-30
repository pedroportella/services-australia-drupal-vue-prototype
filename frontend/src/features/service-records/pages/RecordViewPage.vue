<script setup lang="ts">
defineProps<{
  id: string;
}>();
</script>

<template>
  <section class="page-section">
    <h1>Record {{ id }}</h1>
    <p>This will become the read-only submitted record view.</p>
  </section>
</template>
