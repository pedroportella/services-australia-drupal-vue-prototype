<script setup lang="ts">
import { AgdsAlert, AgdsButton } from '@se/ui-library';
</script>

<template>
  <section class="page-section">
    <p class="eyebrow">Services Australia interview prototype</p>
    <h1>Citizen Service Record Prototype</h1>
    <p>
      A Vue and Drupal architecture skeleton for a secure, accessible and testable
      government-style digital service.
    </p>
    <AgdsAlert title="Frontend adapter spike">
      <p>This screen is now consuming Vue-native components from the shared UI library.</p>
    </AgdsAlert>
    <AgdsButton href="/records/new">Start a new record</AgdsButton>
  </section>
</template>
