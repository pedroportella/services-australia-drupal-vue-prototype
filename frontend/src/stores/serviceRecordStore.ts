import { defineStore } from 'pinia';
import { getServiceRecords } from '@/services/serviceRecordsApi';
import type { ServiceRecordSummary } from '@/features/service-records/types/serviceRecord';

interface ServiceRecordState {
  records: ServiceRecordSummary[];
  loading: boolean;
  error: string | null;
}

export const useServiceRecordStore = defineStore('service-records', {
  state: (): ServiceRecordState => ({
    records: [],
    loading: false,
    error: null,
  }),
  actions: {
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
  },
});
