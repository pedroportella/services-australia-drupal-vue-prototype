<script setup lang="ts">
import type { ServiceRecordDraft } from '@/features/service-records/types/serviceRecord';

defineProps<{
  draft: ServiceRecordDraft;
}>();
</script>

<template>
  <div class="review-grid">
    <section class="review-card">
      <h3>Applicant</h3>
      <dl>
        <dt>Name</dt>
        <dd>{{ draft.applicant.firstName }} {{ draft.applicant.lastName }}</dd>
        <dt>Date of birth</dt>
        <dd>{{ draft.applicant.dateOfBirth }}</dd>
      </dl>
    </section>

    <section class="review-card">
      <h3>Contact</h3>
      <dl>
        <dt>Email</dt>
        <dd>{{ draft.contact.email }}</dd>
        <dt>Phone</dt>
        <dd>{{ draft.contact.phone }}</dd>
        <dt>Residential address</dt>
        <dd>{{ draft.contact.residentialAddress }}</dd>
      </dl>
    </section>

    <section class="review-card">
      <h3>Related parties / dependants</h3>
      <ul v-if="draft.relatedParties.length">
        <li v-for="(party, index) in draft.relatedParties" :key="index">
          {{ party.relationship }} - {{ party.firstName }} {{ party.lastName }}
        </li>
      </ul>
      <p v-else>No related parties added.</p>
    </section>

    <section class="review-card">
      <h3>Supporting documents</h3>
      <ul v-if="draft.supportingDocuments.length">
        <li v-for="(document, index) in draft.supportingDocuments" :key="index">
          {{ document.category }} - {{ document.fileName }}
          <span v-if="document.fileSize">({{ Math.ceil(document.fileSize / 1024) }} KB)</span>
          <span v-if="document.notes">({{ document.notes }})</span>
        </li>
      </ul>
      <p v-else>No documents added for this prototype submission.</p>
    </section>
  </div>
</template>
