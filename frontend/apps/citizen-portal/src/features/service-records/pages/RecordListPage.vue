<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  AgdsAlert,
  AgdsEmptyState,
  AgdsPageContent,
  AgdsSearchInput,
  AgdsSelect,
  AgdsStack,
  AgdsStatusBadge,
  AgdsTable,
  AgdsTableActionMenu,
  AgdsTableSortHeader,
} from '@se/ui-library';
import {
  formatServiceRecordStatus,
  getServiceRecordStatusTone,
  SERVICE_RECORD_STATUS_FILTER_ALL,
  SERVICE_RECORD_STATUS_OPTIONS,
} from '@se/utils';
import type { ServiceRecordSummary } from '@se/services';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

type RecordListSortKey = 'referenceNumber' | 'applicantName' | 'status' | 'submittedAt';
type SortDirection = 'ascending' | 'descending';

const store = useServiceRecordStore();
const searchTerm = ref('');
const statusFilter = ref(SERVICE_RECORD_STATUS_FILTER_ALL);
const sortKey = ref<RecordListSortKey>('submittedAt');
const sortDirection = ref<SortDirection>('descending');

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

const sortedRecords = computed(() => {
  return [...filteredRecords.value].sort((firstRecord, secondRecord) => {
    const firstValue = getSortValue(firstRecord, sortKey.value);
    const secondValue = getSortValue(secondRecord, sortKey.value);
    const comparison = firstValue.localeCompare(secondValue, undefined, { numeric: true, sensitivity: 'base' });

    return sortDirection.value === 'ascending' ? comparison : comparison * -1;
  });
});

const tableCaption = computed(() => {
  const filteredCount = sortedRecords.value.length;
  const totalCount = store.records.length;
  const recordLabel = filteredCount === 1 ? 'record' : 'records';

  if (filteredCount === totalCount) {
    return `Showing ${filteredCount} ${recordLabel}`;
  }

  return `Showing ${filteredCount} of ${totalCount} records`;
});

function getSortValue(record: ServiceRecordSummary, key: RecordListSortKey) {
  if (key === 'status') {
    return formatServiceRecordStatus(record.status);
  }

  return record[key] ?? '';
}

function sortRecords(nextSortKey: string) {
  const typedSortKey = nextSortKey as RecordListSortKey;

  if (sortKey.value === typedSortKey) {
    sortDirection.value = sortDirection.value === 'ascending' ? 'descending' : 'ascending';
    return;
  }

  sortKey.value = typedSortKey;
  sortDirection.value = 'ascending';
}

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

      <div class="records-list-page__filters" aria-label="Record filters">
        <AgdsSearchInput
          id="record-search"
          v-model="searchTerm"
          label="Search records"
          placeholder="Search reference or applicant"
          hide-optional-label
        />
        <AgdsSelect
          id="record-status"
          v-model="statusFilter"
          label="Status"
          :options="SERVICE_RECORD_STATUS_OPTIONS"
          hide-optional-label
          max-width="lg"
        />
      </div>

      <p v-if="store.loading">Loading records...</p>
      <AgdsAlert v-else-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>
      <p class="visually-hidden" aria-live="polite">{{ !store.loading && !store.error ? tableCaption : '' }}</p>

      <AgdsTable
        v-if="!store.loading && !store.error && sortedRecords.length"
        :caption="tableCaption"
        aria-label="Submitted records"
        :row-count="sortedRecords.length"
      >
        <thead>
          <tr>
            <AgdsTableSortHeader
              label="Reference"
              column-key="referenceNumber"
              :sort-key="sortKey"
              :sort-direction="sortDirection"
              @sort="sortRecords"
            />
            <AgdsTableSortHeader
              label="Applicant"
              column-key="applicantName"
              :sort-key="sortKey"
              :sort-direction="sortDirection"
              @sort="sortRecords"
            />
            <AgdsTableSortHeader
              label="Status"
              column-key="status"
              :sort-key="sortKey"
              :sort-direction="sortDirection"
              @sort="sortRecords"
            />
            <AgdsTableSortHeader
              label="Submitted"
              column-key="submittedAt"
              :sort-key="sortKey"
              :sort-direction="sortDirection"
              @sort="sortRecords"
            />
            <th class="se-table__actions-heading" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="record in sortedRecords" :key="record.id">
            <td><RouterLink :to="`/records/${record.id}`">{{ record.referenceNumber }}</RouterLink></td>
            <td>{{ record.applicantName }}</td>
            <td>
              <AgdsStatusBadge :tone="getServiceRecordStatusTone(record.status)">
                {{ formatServiceRecordStatus(record.status) }}
              </AgdsStatusBadge>
            </td>
            <td>{{ record.submittedAt ?? 'Not available' }}</td>
            <td class="se-table__actions-cell">
              <AgdsTableActionMenu
                :id="`record-actions-${record.id}`"
                :button-label="`Actions for record ${record.referenceNumber}`"
                :actions="[
                  {
                    label: 'View record',
                    href: `/records/${record.id}`,
                    icon: 'records',
                  },
                ]"
              />
            </td>
          </tr>
        </tbody>
      </AgdsTable>
      <AgdsEmptyState v-else-if="!store.loading && !store.error">
        <p>No matching records found.</p>
      </AgdsEmptyState>
    </AgdsStack>
  </AgdsPageContent>
</template>
