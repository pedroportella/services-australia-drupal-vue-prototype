<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  AgdsAlert,
  AgdsEmptyState,
  AgdsPageContent,
  AgdsSelect,
  AgdsStack,
  AgdsStatusBadge,
  AgdsTable,
  AgdsTextInput,
} from '@se/ui-library';
import {
  formatServiceRecordStatus,
  getServiceRecordStatusTone,
  SERVICE_RECORD_STATUS_FILTER_ALL,
  SERVICE_RECORD_STATUS_OPTIONS,
} from '@se/utils';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const store = useServiceRecordStore();
const searchTerm = ref('');
const statusFilter = ref(SERVICE_RECORD_STATUS_FILTER_ALL);

const filteredRecords = computed(() => {
  const search = searchTerm.value.trim().toLowerCase();

  return store.records.filter((record) => {
    const matchesStatus = statusFilter.value === SERVICE_RECORD_STATUS_FILTER_ALL || record.status === statusFilter.value;
    const matchesSearch =
      !search ||
      record.referenceNumber.toLowerCase().includes(search) ||
      record.applicantName.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });
});

onMounted(() => {
  void store.loadRecords();
});
</script>

<template>
  <AgdsPageContent as="section" labelledby="records-heading">
    <AgdsStack gap="xl">
      <AgdsStack gap="sm">
        <p class="eyebrow">Staff view</p>
        <h1 id="records-heading">Submitted records</h1>
        <p class="helper-text">Search and filter records submitted through the Drupal API vertical slice.</p>
      </AgdsStack>

      <div class="filter-panel" aria-label="Record filters">
        <AgdsTextInput
          id="record-search"
          v-model="searchTerm"
          label="Search records"
          type="search"
          placeholder="Search reference or applicant"
          hide-optional-label
          block
        />
        <AgdsSelect
          id="record-status"
          v-model="statusFilter"
          label="Status"
          :options="SERVICE_RECORD_STATUS_OPTIONS"
          hide-optional-label
          block
        />
      </div>

      <p v-if="store.loading">Loading records...</p>
      <AgdsAlert v-else-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>
      <AgdsTable v-else-if="filteredRecords.length">
        <thead>
          <tr>
            <th scope="col">Reference</th>
            <th scope="col">Applicant</th>
            <th scope="col">Status</th>
            <th scope="col">Submitted</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in filteredRecords" :key="record.id">
            <td><RouterLink :to="`/records/${record.id}`">{{ record.referenceNumber }}</RouterLink></td>
            <td>{{ record.applicantName }}</td>
            <td>
              <AgdsStatusBadge :tone="getServiceRecordStatusTone(record.status)">
                {{ formatServiceRecordStatus(record.status) }}
              </AgdsStatusBadge>
            </td>
            <td>{{ record.submittedAt ?? 'Not available' }}</td>
          </tr>
        </tbody>
      </AgdsTable>
      <AgdsEmptyState v-else>
        <p>No matching records found.</p>
      </AgdsEmptyState>
    </AgdsStack>
  </AgdsPageContent>
</template>
