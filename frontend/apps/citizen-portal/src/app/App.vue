<script setup lang="ts">
import { Layout } from '@se/ui-library';
</script>

<template>
  <Layout>
    <template #brand>
      <RouterLink class="se-layout__brand" to="/">Citizen Service Record</RouterLink>
    </template>

    <template #nav>
      <RouterLink to="/records">Records</RouterLink>
      <RouterLink to="/records/new">Create record</RouterLink>
    </template>

    <RouterView />
  </Layout>
</template>
