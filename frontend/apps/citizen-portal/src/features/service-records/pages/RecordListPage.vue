<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import {
  AgdsAlert,
  AgdsEmptyState,
  AgdsPagination,
  AgdsPageContent,
  AgdsSearchInput,
  AgdsStack,
  AgdsStatusBadge,
  AgdsTabPanel,
  AgdsTable,
  AgdsTableActionMenu,
  AgdsTableSortHeader,
  AgdsTabs,
} from '@se/ui-library';
import {
  formatServiceRecordStatus,
  getServiceRecordStatusTone,
  SERVICE_RECORD_STATUS_FILTER_ALL,
  SERVICE_RECORD_STATUS_LABELS,
} from '@se/utils';
import type { ServiceRecordStatus, ServiceRecordSummary } from '@se/services';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

type RecordListSortKey = 'referenceNumber' | 'applicantName' | 'status' | 'submittedAt';
type SortDirection = 'ascending' | 'descending';
type RecordListTab = typeof SERVICE_RECORD_STATUS_FILTER_ALL | Extract<ServiceRecordStatus, 'SUBMITTED' | 'UNDER_REVIEW' | 'COMPLETED'>;
const RECORDS_PAGE_SIZE = 10;
const RECORD_TABS_ID = 'record-status-tabs';

const store = useServiceRecordStore();
const searchTerm = ref('');
const activeTab = ref<RecordListTab>(SERVICE_RECORD_STATUS_FILTER_ALL);
const sortKey = ref<RecordListSortKey>('submittedAt');
const sortDirection = ref<SortDirection>('descending');
const currentPage = ref(1);
const pageSize = ref(RECORDS_PAGE_SIZE);
const tabStatuses: RecordListTab[] = [
  SERVICE_RECORD_STATUS_FILTER_ALL,
  'SUBMITTED',
  'UNDER_REVIEW',
  'COMPLETED',
];
const tabLabels: Record<RecordListTab, string> = {
  [SERVICE_RECORD_STATUS_FILTER_ALL]: 'All records',
  SUBMITTED: SERVICE_RECORD_STATUS_LABELS.SUBMITTED,
  UNDER_REVIEW: SERVICE_RECORD_STATUS_LABELS.UNDER_REVIEW,
  COMPLETED: SERVICE_RECORD_STATUS_LABELS.COMPLETED,
};

const recordTabs = computed(() =>
  tabStatuses.map((status) => ({
    id: status,
    label: tabLabels[status],
    count: status === SERVICE_RECORD_STATUS_FILTER_ALL
      ? store.records.length
      : store.records.filter((record) => record.status === status).length,
  })),
);

const filteredRecords = computed(() => {
  const search = searchTerm.value.trim().toLowerCase();

  return store.records.filter((record) => {
    const matchesStatus = activeTab.value === SERVICE_RECORD_STATUS_FILTER_ALL || record.status === activeTab.value;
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

const totalPages = computed(() => Math.max(Math.ceil(sortedRecords.value.length / pageSize.value), 1));
const paginatedRecords = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;

  return sortedRecords.value.slice(start, start + pageSize.value);
});

const tableCaption = computed(() => {
  const filteredCount = sortedRecords.value.length;
  const totalCount = store.records.length;
  const recordLabel = filteredCount === 1 ? 'record' : 'records';

  if (filteredCount === 0) {
    return totalCount === 0 ? 'Showing 0 records' : `Showing 0 of ${totalCount} records`;
  }

  const firstRecord = ((currentPage.value - 1) * pageSize.value) + 1;
  const lastRecord = Math.min(currentPage.value * pageSize.value, filteredCount);
  const pageRange = `Showing ${firstRecord}-${lastRecord} of ${filteredCount} ${recordLabel}`;

  if (filteredCount === totalCount) {
    return pageRange;
  }

  return `${pageRange} filtered from ${totalCount} records`;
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
    currentPage.value = 1;
    return;
  }

  sortKey.value = typedSortKey;
  sortDirection.value = 'ascending';
  currentPage.value = 1;
}

function updatePageSize(nextPageSize: number) {
  const lowestDisplayedRecord = ((currentPage.value - 1) * pageSize.value) + 1;

  pageSize.value = nextPageSize;
  currentPage.value = Math.max(Math.ceil(lowestDisplayedRecord / nextPageSize), 1);
}

onMounted(() => {
  void store.loadRecords();
});

watch([searchTerm, activeTab], () => {
  currentPage.value = 1;
});

watch(totalPages, (nextTotalPages) => {
  if (currentPage.value > nextTotalPages) {
    currentPage.value = nextTotalPages;
  }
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
      </div>

      <p v-if="store.loading">Loading records...</p>
      <AgdsAlert v-else-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>
      <p class="visually-hidden" aria-live="polite">{{ !store.loading && !store.error ? tableCaption : '' }}</p>

      <AgdsTabs
        v-if="!store.loading && !store.error"
        :id="RECORD_TABS_ID"
        v-model:active-tab="activeTab"
        :tabs="recordTabs"
        label="Record status"
      >
        <AgdsTabPanel
          v-for="tab in recordTabs"
          :key="tab.id"
          :tabs-id="RECORD_TABS_ID"
          :tab-id="tab.id"
          :active-tab="activeTab"
        >
          <template v-if="tab.id === activeTab">
            <AgdsTable
              v-if="sortedRecords.length"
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
                <tr v-for="record in paginatedRecords" :key="record.id">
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
            <AgdsPagination
              v-if="sortedRecords.length"
              v-model:current-page="currentPage"
              :page-size="pageSize"
              :total-items="sortedRecords.length"
              plural-noun="records"
              label="Submitted records pagination"
              @update:page-size="updatePageSize"
            />
            <AgdsEmptyState v-else>
              <p>No matching records found.</p>
            </AgdsEmptyState>
          </template>
        </AgdsTabPanel>
      </AgdsTabs>
    </AgdsStack>
  </AgdsPageContent>
</template>
