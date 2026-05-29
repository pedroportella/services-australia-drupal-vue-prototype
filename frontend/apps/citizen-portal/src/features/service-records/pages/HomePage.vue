<script setup lang="ts">
import {
  AgdsActionCard,
  AgdsDivider,
  AgdsFeatureLinkList,
  AgdsPanel,
  AgdsTag,
} from '@se/ui-library';
import {
  DASHBOARD_ACCOUNT,
  DASHBOARD_POPULAR_LINKS,
  DASHBOARD_SERVICE_CARDS,
  DASHBOARD_SUPPORT_LINKS,
} from '@se/utils';
</script>

<template>
  <section class="dashboard-page" aria-labelledby="dashboard-heading">
    <div class="dashboard-page__profile-header">
      <h1 id="dashboard-heading">{{ DASHBOARD_ACCOUNT.serviceProfileName }}</h1>

      <div class="dashboard-page__profile-meta">
        <span>Profile ID</span>
        <AgdsTag>{{ DASHBOARD_ACCOUNT.serviceProfileId }}</AgdsTag>
      </div>

      <RouterLink to="/records">View service profile details</RouterLink>
    </div>

    <ul class="dashboard-page__card-grid" aria-label="Service record actions">
      <li v-for="card in DASHBOARD_SERVICE_CARDS" :key="card.id">
        <AgdsActionCard
          :href="card.href"
          :title="card.title"
          :description="card.description"
          heading-level="h2"
        >
          <p v-if="card.meta">{{ card.meta }}</p>
        </AgdsActionCard>
      </li>
    </ul>

    <AgdsDivider />

    <section class="dashboard-page__section" aria-labelledby="popular-links-heading">
      <h2 id="popular-links-heading">Popular links</h2>
      <div class="dashboard-page__feature-links">
        <AgdsFeatureLinkList :links="DASHBOARD_POPULAR_LINKS" />
      </div>
    </section>

    <AgdsDivider />

    <AgdsPanel title="Support">
      <p class="helper-text">Find help before starting or updating a service record.</p>
      <ul class="dashboard-page__support-list">
        <li v-for="link in DASHBOARD_SUPPORT_LINKS" :key="link.id">
          <RouterLink :to="link.href">{{ link.label }}</RouterLink>
        </li>
      </ul>
    </AgdsPanel>
  </section>
</template>
