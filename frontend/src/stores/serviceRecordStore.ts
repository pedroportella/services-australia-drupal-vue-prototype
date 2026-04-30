import { defineStore } from 'pinia';
import { createServiceRecord, getServiceRecord, getServiceRecords } from '@/services/serviceRecordsApi';
import type { ServiceRecord, ServiceRecordDraft, ServiceRecordSummary } from '@/features/service-records/types/serviceRecord';

export const emptyDraft = (): ServiceRecordDraft => ({
  applicant: {
    firstName: '',
    lastName: '',
    dateOfBirth: '',
  },
  contact: {
    email: '',
    phone: '',
    residentialAddress: '',
  },
  relatedParties: [],
  supportingDocuments: [],
});

interface ServiceRecordState {
  records: ServiceRecordSummary[];
  selectedRecord: ServiceRecord | null;
  draft: ServiceRecordDraft;
  loading: boolean;
  submitting: boolean;
  error: string | null;
}

export const useServiceRecordStore = defineStore('service-records', {
  state: (): ServiceRecordState => ({
    records: [],
    selectedRecord: null,
    draft: emptyDraft(),
    loading: false,
    submitting: false,
    error: null,
  }),
  actions: {
    resetDraft() {
      this.draft = emptyDraft();
      this.error = null;
    },
    async loadRecords() {
      this.loading = true;
      this.error = null;

      try {
        this.records = await getServiceRecords();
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
    async submitDraft() {
      this.submitting = true;
      this.error = null;

      try {
        const record = await createServiceRecord(this.draft);
        this.selectedRecord = record;
        this.records = [record, ...this.records.filter((existing) => existing.id !== record.id)];
        this.resetDraft();
        return record;
      } catch (error) {
        this.error = error instanceof Error ? error.message : 'Unable to submit record.';
        throw error;
      } finally {
        this.submitting = false;
      }
    },
  },
});
