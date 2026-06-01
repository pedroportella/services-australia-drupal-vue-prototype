import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ServiceRecordApiError,
  createServiceRecord,
  emptyServiceRecordDraft,
  getServiceRecords,
  updateServiceRecordStatuses,
} from '@se/services';

describe('service records API', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('preserves backend field errors on validation failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: 'Validation failed.',
            errors: {
              'contact.email': 'Enter a valid email address.',
            },
          }),
          {
            status: 422,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      ),
    );

    await expect(createServiceRecord(emptyServiceRecordDraft())).rejects.toMatchObject({
      name: 'ServiceRecordApiError',
      message: 'Validation failed.',
      status: 422,
      errors: {
        'contact.email': 'Enter a valid email address.',
      },
    } satisfies Partial<ServiceRecordApiError>);
  });

  it('requests service record list query parameters and reads paged responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          items: [
            {
              id: 'record-1',
              referenceNumber: 'CSR-0001',
              applicantName: 'Marta Garcia',
              status: 'SUBMITTED',
              submittedAt: '2026-05-30T00:00:00.000Z',
            },
          ],
          meta: {
            totalItems: 1,
            totalAllItems: 36,
            page: 2,
            pageSize: 10,
            totalPages: 3,
            statusCounts: {
              all: 1,
              SUBMITTED: 1,
              UNDER_REVIEW: 0,
              COMPLETED: 0,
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
    );

    vi.stubGlobal('fetch', fetchMock);

    const response = await getServiceRecords({
      search: 'Marta',
      status: 'SUBMITTED',
      sort: 'applicantName',
      direction: 'ascending',
      page: 2,
      pageSize: 10,
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/service-records?search=Marta&status=SUBMITTED&sort=applicantName&direction=ascending&page=2&pageSize=10');
    expect(response.items[0].referenceNumber).toBe('CSR-0001');
    expect(response.meta.totalAllItems).toBe(36);
  });

  it('normalises legacy list array responses while the backend contract is rolling forward', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify([
            {
              id: 'record-1',
              referenceNumber: 'CSR-0001',
              applicantName: 'Marta Garcia',
              status: 'SUBMITTED',
            },
          ]),
          {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      ),
    );

    const response = await getServiceRecords({ page: 1, pageSize: 10 });

    expect(response.items).toHaveLength(1);
    expect(response.meta.statusCounts.SUBMITTED).toBe(1);
    expect(response.meta.totalItems).toBe(1);
  });

  it('posts batch status updates and returns partial failure details', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          updatedRecords: [
            {
              id: 'record-1',
              referenceNumber: 'CSR-0001',
              applicantName: 'Marta Garcia',
              status: 'UNDER_REVIEW',
              submittedAt: '2026-05-30T00:00:00.000Z',
            },
          ],
          errors: [
            {
              recordId: 'record-2',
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
    );

    vi.stubGlobal('fetch', fetchMock);

    const response = await updateServiceRecordStatuses({
      recordIds: ['record-1', 'record-2'],
      status: 'UNDER_REVIEW',
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/service-records/batch-status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recordIds: ['record-1', 'record-2'],
        status: 'UNDER_REVIEW',
      }),
    });
    expect(response.updatedRecords[0].status).toBe('UNDER_REVIEW');
    expect(response.errors[0].recordId).toBe('record-2');
  });

  it('uses the fallback message when an error response is not JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('Service unavailable', { status: 503 })),
    );

    await expect(createServiceRecord(emptyServiceRecordDraft())).rejects.toMatchObject({
      name: 'ServiceRecordApiError',
      message: 'Unable to create service record.',
      status: 503,
      errors: {},
    } satisfies Partial<ServiceRecordApiError>);
  });
});
