<script setup lang="ts">
import { onMounted, watch } from 'vue';
import { AgdsAlert, AgdsPageContent, AgdsStack, AgdsSummaryList } from '@se/ui-library';
import { formatServiceRecordDate, formatServiceRecordStatus } from '@se/utils';
import RecordReview from '@/features/service-records/components/RecordReview.vue';
import type { ServiceRecord } from '@se/services';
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
    { term: 'Submitted', description: formatServiceRecordDate(record.submittedAt) },
  ];
}

onMounted(loadRecord);
watch(() => props.id, loadRecord);
</script>

<template>
  <AgdsPageContent as="section" labelledby="record-heading">
    <AgdsStack gap="xl">
      <AgdsStack gap="sm">
        <p class="eyebrow">Submitted record</p>
        <h1 id="record-heading">Record {{ id }}</h1>
      </AgdsStack>

      <p v-if="store.loading">Loading record...</p>
      <AgdsAlert v-else-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>
      <AgdsStack v-else-if="store.selectedRecord" gap="xl">
        <AgdsSummaryList :items="recordSummary(store.selectedRecord)" />
        <RecordReview :draft="store.selectedRecord" />
      </AgdsStack>
    </AgdsStack>
  </AgdsPageContent>
</template>
