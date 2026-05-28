<script setup lang="ts">
import { AgdsActionCard, AgdsPanel, AgdsStatusBadge } from '@se/ui-library';
import {
  DASHBOARD_ACCOUNT,
  DASHBOARD_ACTION_CARDS,
  DASHBOARD_SERVICE_CARDS,
  DASHBOARD_SUPPORT_LINKS,
} from '@se/utils';
</script>

<template>
  <section class="dashboard-page" aria-labelledby="dashboard-heading">
    <div class="dashboard-page__account">
      <div class="dashboard-page__avatar" aria-hidden="true">{{ DASHBOARD_ACCOUNT.initials }}</div>
      <div>
        <p class="dashboard-page__context">{{ DASHBOARD_ACCOUNT.contextLabel }}</p>
        <h1 id="dashboard-heading">Hi, {{ DASHBOARD_ACCOUNT.firstName }}</h1>
      </div>
    </div>

    <ul class="dashboard-page__card-grid" aria-label="Account actions">
      <li v-for="card in DASHBOARD_ACTION_CARDS" :key="card.id">
        <AgdsActionCard
          :href="card.href"
          :title="card.title"
          :description="card.description"
          heading-level="h2"
        >
          <template v-if="card.badgeValue" #badge>
            <AgdsStatusBadge tone="info" :aria-label="card.badgeLabel">{{ card.badgeValue }}</AgdsStatusBadge>
          </template>
        </AgdsActionCard>
      </li>
    </ul>

    <section class="dashboard-page__section" aria-labelledby="services-heading">
      <div class="dashboard-page__section-header">
        <h2 id="services-heading">Your services</h2>
        <p>You can start, continue or review service records from here.</p>
      </div>

      <ul class="dashboard-page__card-grid">
        <li v-for="card in DASHBOARD_SERVICE_CARDS" :key="card.id">
          <AgdsActionCard :href="card.href" :title="card.title" :description="card.description">
            <p v-if="card.meta">{{ card.meta }}</p>
          </AgdsActionCard>
        </li>
      </ul>
    </section>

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
