import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('persists selected submitted record status updates without changing failed records', async () => {
    const store = useServiceRecordStore();
    store.records = [submittedRecord, completedRecord];
    store.recordListMeta = {
      totalItems: 2,
      totalAllItems: 2,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      statusCounts: {
        all: 2,
        SUBMITTED: 1,
        UNDER_REVIEW: 0,
        COMPLETED: 1,
      },
    };

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            updatedRecords: [{ ...submittedRecord, status: 'UNDER_REVIEW' }],
            errors: [
              {
                recordId: 'completed-record',
                message: 'Only submitted records can be marked as under review.',
              },
            ],
            meta: {
              totalItems: 2,
              totalAllItems: 2,
              page: 1,
              pageSize: 10,
              totalPages: 1,
              statusCounts: {
                all: 2,
                SUBMITTED: 0,
                UNDER_REVIEW: 1,
                COMPLETED: 1,
              },
            },
          }),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      ),
    );

    const response = await store.markSubmittedRecordsUnderReview(['submitted-record', 'completed-record']);

    expect(store.records).toEqual([
      { ...submittedRecord, status: 'UNDER_REVIEW' },
      completedRecord,
    ]);
    expect(response.errors).toHaveLength(1);
    expect(store.recordListMeta.statusCounts).toEqual({
      all: 2,
      SUBMITTED: 0,
      UNDER_REVIEW: 1,
      COMPLETED: 1,
    });
  });
});
