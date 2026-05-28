<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { AgdsAlert, AgdsSummaryList } from '@se/ui-library';
import { formatServiceRecordStatus } from '@se/utils';
import RecordReview from '@/features/service-records/components/RecordReview.vue';
import type { ServiceRecord } from '@/features/service-records/types/serviceRecord';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const props = defineProps<{
  id: string;
}>();

const store = useServiceRecordStore();

function loadRecord() {
  void store.loadRecord(props.id);
}

function recordSummary(record: ServiceRecord) {
  return [
    { term: 'Reference number', description: record.referenceNumber },
    { term: 'Status', description: formatServiceRecordStatus(record.status) },
    { term: 'Submitted', description: record.submittedAt ?? 'Not available' },
  ];
}

onMounted(loadRecord);
watch(() => props.id, loadRecord);
</script>

<template>
  <section class="page-section">
    <p class="eyebrow">Submitted record</p>
    <h1>Record {{ id }}</h1>

    <p v-if="store.loading">Loading record...</p>
    <AgdsAlert v-else-if="store.error" tone="error">
      <p>{{ store.error }}</p>
    </AgdsAlert>
    <div v-else-if="store.selectedRecord">
      <AgdsSummaryList :items="recordSummary(store.selectedRecord)" />
      <RecordReview :draft="store.selectedRecord" />
    </div>
  </section>
</template>
