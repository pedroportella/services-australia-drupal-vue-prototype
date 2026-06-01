import { defineStore } from 'pinia';
import {
  ServiceRecordApiError,
  createServiceRecord,
  emptyServiceRecordDraft,
  getServiceRecord,
  getServiceRecords,
  normaliseServiceRecordDraft,
  updateServiceRecordStatuses,
  type ServiceRecord,
  type ServiceRecordBatchStatusResponse,
  type ServiceRecordDraft,
  type ServiceRecordListMeta,
  type ServiceRecordListQuery,
  type ServiceRecordSummary,
} from '@se/services';

const draftStorageKey = 'citizen-service-record-draft';

interface ServiceRecordState {
  records: ServiceRecordSummary[];
  recordListMeta: ServiceRecordListMeta;
  selectedRecord: ServiceRecord | null;
  draft: ServiceRecordDraft;
  loading: boolean;
  submitting: boolean;
  batchProcessing: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
}

const defaultRecordListMeta: ServiceRecordListMeta = {
  totalItems: 0,
  totalAllItems: 0,
  page: 1,
  pageSize: 10,
  totalPages: 1,
  statusCounts: {
    all: 0,
    SUBMITTED: 0,
    UNDER_REVIEW: 0,
    COMPLETED: 0,
  },
};

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
}

export const useServiceRecordStore = defineStore('service-records', {
  state: (): ServiceRecordState => ({
    records: [],
    recordListMeta: { ...defaultRecordListMeta, statusCounts: { ...defaultRecordListMeta.statusCounts } },
    selectedRecord: null,
    draft: emptyServiceRecordDraft(),
    loading: false,
    submitting: false,
    batchProcessing: false,
    error: null,
    fieldErrors: {},
  }),
  actions: {
    restoreDraft() {
      if (!isBrowser()) {
        return;
      }

      const savedDraft = window.sessionStorage.getItem(draftStorageKey);

      if (!savedDraft) {
        return;
      }

      try {
        this.draft = normaliseServiceRecordDraft(JSON.parse(savedDraft) as Partial<ServiceRecordDraft>);
      } catch {
        window.sessionStorage.removeItem(draftStorageKey);
      }
    },
    persistDraft() {
      if (!isBrowser()) {
        return;
      }

      window.sessionStorage.setItem(draftStorageKey, JSON.stringify(this.draft));
    },
    resetDraft() {
      this.draft = emptyServiceRecordDraft();
      this.error = null;
      this.fieldErrors = {};

      if (isBrowser()) {
        window.sessionStorage.removeItem(draftStorageKey);
      }
    },
    clearFieldErrors() {
      this.fieldErrors = {};
    },
    async loadRecords(query: ServiceRecordListQuery = {}) {
      this.loading = true;
      this.error = null;

      try {
        const response = await getServiceRecords(query);
        this.records = response.items;
        this.recordListMeta = response.meta;
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unable to load records.';
      } finally {
        this.loading = false;
      }
    },
    async loadRecord(id: string) {
      this.loading = true;
      this.error = null;

      try {
        this.selectedRecord = await getServiceRecord(id);
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unable to load record.';
      } finally {
        this.loading = false;
      }
    },
    async markSubmittedRecordsUnderReview(
      recordIds: string[],
      reloadQuery?: ServiceRecordListQuery,
    ): Promise<ServiceRecordBatchStatusResponse> {
      const selectedIds = new Set(recordIds);

      if (!selectedIds.size) {
        return {
          updatedRecords: [],
          errors: [],
          meta: this.recordListMeta,
        };
      }

      this.batchProcessing = true;
      this.error = null;

      try {
        const response = await updateServiceRecordStatuses({
          recordIds: [...selectedIds],
          status: 'UNDER_REVIEW',
        });
        const updatedRecordById = new Map(response.updatedRecords.map((record) => [record.id, record]));

        this.records = this.records.map((record) => updatedRecordById.get(record.id) ?? record);
        this.recordListMeta = response.meta;

        if (this.selectedRecord) {
          const updatedSelectedRecord = updatedRecordById.get(this.selectedRecord.id);

          if (updatedSelectedRecord) {
            this.selectedRecord = { ...this.selectedRecord, status: updatedSelectedRecord.status };
          }
        }

        if (reloadQuery) {
          await this.loadRecords(reloadQuery);
        }

        return response;
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unable to update selected records.';
        throw error;
      } finally {
        this.batchProcessing = false;
      }
    },
    async submitDraft() {
      if (this.submitting) {
        throw new Error('Submission already in progress.');
      }

      this.submitting = true;
      this.error = null;
      this.fieldErrors = {};

      try {
        const record = await createServiceRecord(this.draft);
        this.selectedRecord = record;
        this.records = [record, ...this.records.filter((existing) => existing.id !== record.id)];
        this.recordListMeta = {
          ...this.recordListMeta,
          totalItems: this.recordListMeta.totalItems + 1,
          totalAllItems: this.recordListMeta.totalAllItems + 1,
          statusCounts: {
            ...this.recordListMeta.statusCounts,
            all: this.recordListMeta.statusCounts.all + 1,
            SUBMITTED: this.recordListMeta.statusCounts.SUBMITTED + 1,
          },
        };
        this.resetDraft();
        return record;
      } catch (error) {
        if (error instanceof ServiceRecordApiError) {
          this.error = error.message;
          this.fieldErrors = error.errors;
        } else {
          this.error = error instanceof Error ? error.message : 'Unable to submit record.';
        }

        throw error;
      } finally {
        this.submitting = false;
      }
    },
  },
});
