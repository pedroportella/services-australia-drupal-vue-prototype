<script setup lang="ts">
import { computed } from 'vue';
import { AgdsEmptyState, AgdsPanel, AgdsSummaryList } from '@se/ui-library';
import type { ServiceRecordDraft } from '@/features/service-records/types/serviceRecord';

const props = defineProps<{
  draft: ServiceRecordDraft;
}>();

const applicantSummary = computed(() => [
  { term: 'Name', description: `${props.draft.applicant.firstName} ${props.draft.applicant.lastName}` },
  { term: 'Date of birth', description: props.draft.applicant.dateOfBirth },
]);

const contactSummary = computed(() => [
  { term: 'Email', description: props.draft.contact.email },
  { term: 'Phone', description: props.draft.contact.phone },
  { term: 'Residential address', description: props.draft.contact.residentialAddress },
]);

function formatFileSize(size?: number) {
  if (!size) {
    return 'Size not available';
  }

  if (size < 1024 * 1024) {
    return `${Math.ceil(size / 1024)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<template>
  <div class="record-review-grid">
    <AgdsPanel title="Applicant">
      <AgdsSummaryList :items="applicantSummary" />
    </AgdsPanel>

    <AgdsPanel title="Contact">
      <AgdsSummaryList :items="contactSummary" />
    </AgdsPanel>

    <AgdsPanel title="Related parties / dependants">
      <ul v-if="draft.relatedParties.length">
        <li v-for="(party, index) in draft.relatedParties" :key="index">
          {{ party.relationship }} - {{ party.firstName }} {{ party.lastName }}
        </li>
      </ul>
      <AgdsEmptyState v-else>
        <p>No related parties added.</p>
      </AgdsEmptyState>
    </AgdsPanel>

    <AgdsPanel title="Supporting documents">
      <ul v-if="draft.supportingDocuments.length" class="document-review-list">
        <li v-for="(document, index) in draft.supportingDocuments" :key="index">
          <strong>{{ document.category }}</strong> -
          <a
            v-if="document.url"
            :href="document.url"
            target="_blank"
            rel="noreferrer"
          >{{ document.fileName }}</a>
          <span v-else>{{ document.fileName }}</span>
          <span>({{ formatFileSize(document.fileSize) }})</span>
          <span v-if="document.fileType"> - {{ document.fileType }}</span>
          <span v-if="document.fileId"> - Drupal file {{ document.fileId }}</span>
          <span v-if="document.mediaId"> - media {{ document.mediaId }}</span>
          <span v-if="document.notes"> - {{ document.notes }}</span>
        </li>
      </ul>
      <AgdsEmptyState v-else>
        <p>No documents added for this prototype submission.</p>
      </AgdsEmptyState>
    </AgdsPanel>
  </div>
</template>
