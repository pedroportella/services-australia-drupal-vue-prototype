import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import type { ServiceRecordSummary } from '@se/services';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const submittedRecord: ServiceRecordSummary = {
  id: 'submitted-record',
  referenceNumber: 'CSR-1001',
  applicantName: 'Alex Citizen',
  status: 'SUBMITTED',
  submittedAt: '2026-05-30T00:00:00.000Z',
};

const completedRecord: ServiceRecordSummary = {
  id: 'completed-record',
  referenceNumber: 'CSR-1002',
  applicantName: 'Jordan Citizen',
  status: 'COMPLETED',
  submittedAt: '2026-05-29T00:00:00.000Z',
};

describe('service record store actions', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('marks selected submitted records as under review without changing other statuses', () => {
    const store = useServiceRecordStore();
    store.records = [submittedRecord, completedRecord];

    store.markSubmittedRecordsUnderReview(['submitted-record', 'completed-record']);

    expect(store.records).toEqual([
      { ...submittedRecord, status: 'UNDER_REVIEW' },
      completedRecord,
    ]);
  });
});
