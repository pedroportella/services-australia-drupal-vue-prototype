<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import {
  AgdsAlert,
  AgdsButton,
  AgdsCallout,
  AgdsCheckbox,
  AgdsEmptyState,
  AgdsPagination,
  AgdsPageContent,
  AgdsSearchInput,
  AgdsSelect,
  AgdsStack,
  AgdsStatusBadge,
  AgdsTabPanel,
  AgdsTable,
  AgdsTableActionMenu,
  AgdsTableAnnouncement,
  AgdsTableBatchActionsBar,
  AgdsTableBatchActionsTitle,
  AgdsTableHeader,
  AgdsTableSortHeader,
  AgdsTabs,
} from '@se/ui-library';
import {
  formatServiceRecordDate,
  formatServiceRecordStatus,
  getServiceRecordStatusTone,
  SERVICE_RECORD_STATUS_FILTER_ALL,
  SERVICE_RECORD_STATUS_LABELS,
} from '@se/utils';
import type {
  ServiceRecordListQuery,
  ServiceRecordListSortDirection,
  ServiceRecordListSortKey,
  ServiceRecordStatus,
} from '@se/services';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

type RecordListSortKey = ServiceRecordListSortKey;
type SortDirection = ServiceRecordListSortDirection;
type RecordListTab = typeof SERVICE_RECORD_STATUS_FILTER_ALL | Extract<ServiceRecordStatus, 'SUBMITTED' | 'UNDER_REVIEW' | 'COMPLETED'>;
const RECORDS_PAGE_SIZE = 10;
const RECORD_TABS_ID = 'record-status-tabs';
const SEARCH_DEBOUNCE_MS = 300;

const store = useServiceRecordStore();
const searchTerm = ref('');
const activeTab = ref<RecordListTab>(SERVICE_RECORD_STATUS_FILTER_ALL);
const sortKey = ref<RecordListSortKey>('submittedAt');
const sortDirection = ref<SortDirection>('descending');
const currentPage = ref(1);
const pageSize = ref(RECORDS_PAGE_SIZE);
const selectedRecordIds = ref(new Set<string>());
const tableAnnouncement = ref('');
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
const sortColumnLabels: Record<RecordListSortKey, string> = {
  referenceNumber: 'Reference',
  applicantName: 'Applicant',
  status: 'Status',
  submittedAt: 'Submitted',
};
const sortOptions = [
  { value: 'referenceNumber:ascending', label: 'Reference (A-Z)' },
  { value: 'referenceNumber:descending', label: 'Reference (Z-A)' },
  { value: 'applicantName:ascending', label: 'Applicant (A-Z)' },
  { value: 'applicantName:descending', label: 'Applicant (Z-A)' },
  { value: 'status:ascending', label: 'Status (A-Z)' },
  { value: 'status:descending', label: 'Status (Z-A)' },
  { value: 'submittedAt:ascending', label: 'Submitted (oldest first)' },
  { value: 'submittedAt:descending', label: 'Submitted (newest first)' },
];
let searchDebounceTimer: ReturnType<typeof setTimeout> | undefined;

const recordTabs = computed(() =>
  tabStatuses.map((status) => ({
    id: status,
    label: tabLabels[status],
    count: status === SERVICE_RECORD_STATUS_FILTER_ALL
      ? store.recordListMeta.statusCounts.all
      : store.recordListMeta.statusCounts[status],
  })),
);

const totalPages = computed(() => store.recordListMeta.totalPages);
const paginatedRecords = computed(() => store.records);
const selectablePaginatedRecords = computed(() => paginatedRecords.value.filter((record) => record.status === 'SUBMITTED'));
const selectedSubmittedRecords = computed(() =>
  store.records.filter((record) => selectedRecordIds.value.has(record.id) && record.status === 'SUBMITTED'),
);
const selectedSubmittedCount = computed(() => selectedSubmittedRecords.value.length);
const hasActiveRecordFilters = computed(() =>
  Boolean(searchTerm.value.trim()) || activeTab.value !== SERVICE_RECORD_STATUS_FILTER_ALL,
);
const allVisibleSubmittedSelected = computed(() =>
  selectablePaginatedRecords.value.length > 0 &&
  selectablePaginatedRecords.value.every((record) => selectedRecordIds.value.has(record.id)),
);
const someVisibleSubmittedSelected = computed(() =>
  selectablePaginatedRecords.value.some((record) => selectedRecordIds.value.has(record.id)),
);
const selectAllVisibleIndeterminate = computed(() => someVisibleSubmittedSelected.value && !allVisibleSubmittedSelected.value);
const selectedSortOption = computed(() => `${sortKey.value}:${sortDirection.value}`);
const recordListQuery = computed<ServiceRecordListQuery>(() => ({
  search: searchTerm.value.trim() || undefined,
  status: activeTab.value === SERVICE_RECORD_STATUS_FILTER_ALL ? undefined : activeTab.value,
  sort: sortKey.value,
  direction: sortDirection.value,
  page: currentPage.value,
  pageSize: pageSize.value,
}));

const tableCaption = computed(() => {
  const filteredCount = store.recordListMeta.totalItems;
  const totalCount = store.recordListMeta.totalAllItems;
  const recordLabel = filteredCount === 1 ? 'record' : 'records';

  if (filteredCount === 0) {
    return totalCount === 0 ? 'Showing 0 records' : `Showing 0 of ${totalCount} records`;
  }

  const firstRecord = ((store.recordListMeta.page - 1) * store.recordListMeta.pageSize) + 1;
  const lastRecord = Math.min(store.recordListMeta.page * store.recordListMeta.pageSize, filteredCount);
  const pageRange = `Showing ${firstRecord}-${lastRecord} of ${filteredCount} ${recordLabel}`;

  if (filteredCount === totalCount) {
    return pageRange;
  }

  return `${pageRange} filtered from ${totalCount} records`;
});

async function loadRecordList() {
  await store.loadRecords(recordListQuery.value);
}

function clearSearchDebounce() {
  if (!searchDebounceTimer) {
    return;
  }

  clearTimeout(searchDebounceTimer);
  searchDebounceTimer = undefined;
}

async function applySearchFilter() {
  currentPage.value = 1;
  clearSelection(false);
  await loadRecordList();

  const messagePrefix = searchTerm.value.trim() ? 'Search applied.' : 'Search cleared.';
  announceTableUpdate(`${messagePrefix} ${tableCaption.value}.`);
}

async function sortRecords(nextSortKey: string) {
  const typedSortKey = nextSortKey as RecordListSortKey;
  const nextSortDirection =
    sortKey.value === typedSortKey && sortDirection.value === 'ascending'
      ? 'descending'
      : 'ascending';

  if (sortKey.value === typedSortKey) {
    sortDirection.value = nextSortDirection;
    currentPage.value = 1;
    await loadRecordList();
    announceTableUpdate(`Sorted by ${sortColumnLabels[typedSortKey]} ${nextSortDirection}. ${tableCaption.value}.`);
    return;
  }

  sortKey.value = typedSortKey;
  sortDirection.value = nextSortDirection;
  currentPage.value = 1;
  await loadRecordList();
  announceTableUpdate(`Sorted by ${sortColumnLabels[typedSortKey]} ${nextSortDirection}. ${tableCaption.value}.`);
}

async function updateSortOption(nextSortOption: string) {
  const [nextSortKey, nextSortDirection] = nextSortOption.split(':') as [RecordListSortKey, SortDirection];

  sortKey.value = nextSortKey;
  sortDirection.value = nextSortDirection;
  currentPage.value = 1;
  await loadRecordList();
  announceTableUpdate(`Sorted by ${sortColumnLabels[nextSortKey]} ${nextSortDirection}. ${tableCaption.value}.`);
}

async function updateCurrentPage(nextPage: number) {
  currentPage.value = nextPage;
  await loadRecordList();
  announceTableUpdate(`Page ${nextPage} selected. ${tableCaption.value}.`);
}

async function updatePageSize(nextPageSize: number) {
  const lowestDisplayedRecord = ((currentPage.value - 1) * pageSize.value) + 1;

  pageSize.value = nextPageSize;
  currentPage.value = Math.max(Math.ceil(lowestDisplayedRecord / nextPageSize), 1);
  await loadRecordList();
  announceTableUpdate(`Items per page changed to ${nextPageSize}. ${tableCaption.value}.`);
}

function isRecordSelected(recordId: string) {
  return selectedRecordIds.value.has(recordId);
}

function getRecordRowIndex(index: number) {
  return ((currentPage.value - 1) * pageSize.value) + index + 1;
}

function updateRecordSelection(recordId: string, checked: boolean) {
  const nextSelectedRecordIds = new Set(selectedRecordIds.value);

  if (checked) {
    nextSelectedRecordIds.add(recordId);
  } else {
    nextSelectedRecordIds.delete(recordId);
  }

  selectedRecordIds.value = nextSelectedRecordIds;
  announceSelectionUpdate(nextSelectedRecordIds.size);
}

function updateVisibleSelection(checked: boolean) {
  const nextSelectedRecordIds = new Set(selectedRecordIds.value);

  selectablePaginatedRecords.value.forEach((record) => {
    if (checked) {
      nextSelectedRecordIds.add(record.id);
    } else {
      nextSelectedRecordIds.delete(record.id);
    }
  });

  selectedRecordIds.value = nextSelectedRecordIds;
  announceSelectionUpdate(nextSelectedRecordIds.size);
}

function clearSelection(announce = true) {
  const hadSelection = selectedRecordIds.value.size > 0;

  selectedRecordIds.value = new Set();

  if (announce && hadSelection) {
    announceTableUpdate('Selection cleared.');
  }
}

async function clearRecordFilters() {
  clearSearchDebounce();
  searchTerm.value = '';
  activeTab.value = SERVICE_RECORD_STATUS_FILTER_ALL;
  sortKey.value = 'submittedAt';
  sortDirection.value = 'descending';
  currentPage.value = 1;
  clearSelection(false);
  await loadRecordList();
  announceTableUpdate(`Filters cleared. ${tableCaption.value}.`);
}

async function markSelectedRecordsUnderReview() {
  const recordsToUpdateCount = selectedSubmittedCount.value;
  const recordIds = selectedSubmittedRecords.value.map((record) => record.id);

  if (!recordsToUpdateCount) {
    return;
  }

  try {
    const response = await store.markSubmittedRecordsUnderReview(recordIds, recordListQuery.value);
    const updatedCount = response.updatedRecords.length;
    const failedCount = response.errors.length;

    clearSelection(false);

    if (updatedCount) {
      const recordLabel = updatedCount === 1 ? 'record' : 'records';
      const failureMessage = failedCount
        ? ` ${failedCount} ${failedCount === 1 ? 'record could' : 'records could'} not be updated.`
        : '';

      announceTableUpdate(`${updatedCount} submitted ${recordLabel} marked as under review.${failureMessage} ${tableCaption.value}.`);
      return;
    }

    announceTableUpdate('No submitted records were updated.');
  } catch {
    announceTableUpdate('Selected records could not be updated. Try again.');
  }
}

function announceSelectionUpdate(nextSelectedCount: number) {
  if (nextSelectedCount === 0) {
    announceTableUpdate('No submitted records selected.');
    return;
  }

  const recordLabel = nextSelectedCount === 1 ? 'record' : 'records';
  announceTableUpdate(`${nextSelectedCount} submitted ${recordLabel} selected.`);
}

function announceTableUpdate(message: string) {
  tableAnnouncement.value = message;
}

onMounted(() => {
  void loadRecordList();
});

onBeforeUnmount(() => {
  clearSearchDebounce();
});

watch(searchTerm, () => {
  clearSearchDebounce();
  searchDebounceTimer = setTimeout(() => {
    searchDebounceTimer = undefined;
    void applySearchFilter();
  }, SEARCH_DEBOUNCE_MS);
});

watch(activeTab, async (nextActiveTab) => {
  clearSearchDebounce();
  currentPage.value = 1;
  clearSelection(false);
  await loadRecordList();
  announceTableUpdate(`Filtered to ${tabLabels[nextActiveTab]}. ${tableCaption.value}.`);
});

watch(totalPages, (nextTotalPages) => {
  if (currentPage.value > nextTotalPages) {
    currentPage.value = nextTotalPages;
  }
});

watch(() => store.records, (records) => {
  const selectableRecordIds = new Set(records.filter((record) => record.status === 'SUBMITTED').map((record) => record.id));
  const nextSelectedRecordIds = new Set([...selectedRecordIds.value].filter((recordId) => selectableRecordIds.has(recordId)));

  if (nextSelectedRecordIds.size !== selectedRecordIds.value.size) {
    selectedRecordIds.value = nextSelectedRecordIds;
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

      <p v-if="store.loading">Loading records...</p>
      <AgdsAlert v-else-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>
      <AgdsTableAnnouncement v-if="!store.loading && !store.error" :message="tableAnnouncement" />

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
            <AgdsStack gap="lg">
              <AgdsStack gap="md">
                <h2>{{ tab.label }}</h2>
                <div class="records-list-page__toolbar" aria-label="Record list controls">
                  <div class="records-list-page__search" role="search" aria-label="Record filters">
                    <AgdsSearchInput
                      id="record-search"
                      v-model="searchTerm"
                      label="Search records"
                      placeholder="Search reference or applicant"
                      hide-optional-label
                    />
                  </div>
                  <AgdsSelect
                    id="record-sort"
                    :model-value="selectedSortOption"
                    label="Sort by"
                    :options="sortOptions"
                    hide-optional-label
                    max-width="md"
                    @update:model-value="updateSortOption"
                  />
                </div>
              </AgdsStack>

              <AgdsTable
                v-if="store.records.length"
                :caption="tableCaption"
                caption-description="Column headers with buttons are sortable."
                caption-display="hidden"
                aria-label="Submitted records"
                :row-count="store.recordListMeta.totalItems"
              >
                <thead>
                  <tr class="se-table__select-all-row">
                    <th class="se-table__select-all-cell" colspan="6" scope="colgroup">
                      <AgdsCheckbox
                        :model-value="allVisibleSubmittedSelected"
                        :indeterminate="selectAllVisibleIndeterminate"
                        :disabled="!selectablePaginatedRecords.length"
                        aria-label="Select all submitted records on this page"
                        size="sm"
                        @update:model-value="updateVisibleSelection"
                      >
                        Select all rows
                      </AgdsCheckbox>
                    </th>
                  </tr>
                  <tr>
                    <AgdsTableHeader class="se-table__selection-heading" scope="col">Select</AgdsTableHeader>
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
                    <AgdsTableHeader
                      class="se-table__actions-heading"
                      scope="col"
                      text-align="right"
                      width="1%"
                    >
                      Actions
                    </AgdsTableHeader>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(record, recordIndex) in paginatedRecords"
                    :key="record.id"
                    :aria-selected="isRecordSelected(record.id) || undefined"
                    :aria-rowindex="getRecordRowIndex(recordIndex)"
                  >
                    <td class="se-table__selection-cell">
                      <AgdsCheckbox
                        :model-value="isRecordSelected(record.id)"
                        :disabled="record.status !== 'SUBMITTED'"
                        :aria-label="record.status === 'SUBMITTED'
                          ? `Select submitted record ${record.referenceNumber}`
                          : `Record ${record.referenceNumber} cannot be selected because it is ${formatServiceRecordStatus(record.status).toLowerCase()}`"
                        hide-label
                        size="sm"
                        @update:model-value="(checked) => updateRecordSelection(record.id, checked)"
                      >
                        Select submitted record {{ record.referenceNumber }}
                      </AgdsCheckbox>
                    </td>
                    <td><RouterLink :to="`/records/${record.id}`">{{ record.referenceNumber }}</RouterLink></td>
                    <td>{{ record.applicantName }}</td>
                    <td>
                      <AgdsStatusBadge appearance="subtle" :tone="getServiceRecordStatusTone(record.status)">
                        {{ formatServiceRecordStatus(record.status) }}
                      </AgdsStatusBadge>
                    </td>
                    <td>{{ formatServiceRecordDate(record.submittedAt) }}</td>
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
              <AgdsTableBatchActionsBar v-if="selectedSubmittedCount">
                <AgdsTableBatchActionsTitle>
                  {{ selectedSubmittedCount }} submitted {{ selectedSubmittedCount === 1 ? 'record' : 'records' }} selected
                </AgdsTableBatchActionsTitle>
                <div class="se-table__batch-actions-controls">
                  <AgdsButton
                    variant="secondary"
                    size="sm"
                    :disabled="store.batchProcessing"
                    @click="markSelectedRecordsUnderReview"
                  >
                    {{ store.batchProcessing ? 'Updating...' : 'Mark as under review' }}
                  </AgdsButton>
                  <AgdsButton variant="text" size="sm" @click="clearSelection">
                    Clear selection
                  </AgdsButton>
                </div>
              </AgdsTableBatchActionsBar>
              <AgdsPagination
                v-if="store.recordListMeta.totalItems"
                :current-page="currentPage"
                :page-size="pageSize"
                :total-items="store.recordListMeta.totalItems"
                plural-noun="records"
                label="Submitted records pagination"
                @update:current-page="updateCurrentPage"
                @update:page-size="updatePageSize"
              />
              <AgdsEmptyState v-else>
                <h3>No results found</h3>
                <p>Try adjusting your filter options.</p>
                <div v-if="hasActiveRecordFilters" class="se-empty-state__actions">
                  <AgdsButton variant="primary" size="sm" @click="clearRecordFilters">
                    Clear filters
                  </AgdsButton>
                </div>
              </AgdsEmptyState>
              <AgdsCallout class="records-list-page__help-callout" title="Need help?" heading-level="h2">
                <p>
                  Contact your Services Australia support team if a submitted record looks incorrect,
                  cannot be processed, or needs urgent attention.
                </p>
                <p><a href="/help">Go to Help</a></p>
              </AgdsCallout>
            </AgdsStack>
          </template>
        </AgdsTabPanel>
      </AgdsTabs>
    </AgdsStack>
  </AgdsPageContent>
</template>
