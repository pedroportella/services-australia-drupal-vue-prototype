import { describe, expect, it } from 'vitest';
import {
  MOCK_SUBMITTED_SERVICE_RECORDS,
  createMockServiceRecord,
  emptyServiceRecordDraft,
  getMockServiceRecord,
  getMockServiceRecords,
  updateMockServiceRecordStatuses,
  uploadMockSupportingDocument,
} from '@se/services';

describe('mock service records API', () => {
  it('starts mock mode with enough submitted records for list pagination work', async () => {
    const response = await getMockServiceRecords();

    expect(MOCK_SUBMITTED_SERVICE_RECORDS).toHaveLength(36);
    expect(response.meta.totalItems).toBeGreaterThanOrEqual(36);
    expect(response.items).toHaveLength(10);
    expect(new Set(response.items.map((record) => record.status))).toEqual(new Set(['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED']));
    expect(response.items[0]).toMatchObject({
      referenceNumber: 'CSR-DEMO-0001',
      applicantName: 'Nina Gademan',
    });
  });

  it('filters, sorts and paginates submitted record summaries in mock mode', async () => {
    const response = await getMockServiceRecords({
      search: 'a',
      sort: 'applicantName',
      direction: 'ascending',
      page: 1,
      pageSize: 1,
    });

    expect(response.items).toHaveLength(1);
    expect(response.items[0].applicantName.toLowerCase()).toContain('a');
    expect(response.meta.totalItems).toBeGreaterThan(1);
    expect(response.meta.page).toBe(1);
    expect(response.meta.pageSize).toBe(1);
    expect(response.meta.statusCounts.all).toBe(response.meta.totalItems);
  });

  it('matches backend list metadata semantics in mock mode', async () => {
    const response = await getMockServiceRecords({
      search: 'example.gov.au',
      status: 'SUBMITTED',
      sort: 'submittedAt',
      direction: 'descending',
      page: 1,
      pageSize: 10,
    });

    expect(response.items).toHaveLength(10);
    expect(new Set(response.items.map((record) => record.status))).toEqual(new Set(['SUBMITTED']));
    expect(response.meta.totalItems).toBe(12);
    expect(response.meta.totalAllItems).toBe(36);
    expect(response.meta.totalPages).toBe(2);
    expect(response.meta.statusCounts).toEqual({
      all: 36,
      SUBMITTED: 12,
      UNDER_REVIEW: 12,
      COMPLETED: 12,
    });
  });

  it('creates and returns service records without a backend', async () => {
    const draft = emptyServiceRecordDraft();
    draft.applicant.firstName = 'Marta';
    draft.applicant.lastName = 'Garcia';
    draft.applicant.dateOfBirth = '1990-01-01';
    draft.contact.email = 'marta.garcia@example.gov.au';
    draft.contact.phone = '0400000000';
    draft.contact.residentialAddress = '1 Mock Street, Brisbane';

    const createdRecord = await createMockServiceRecord(draft);
    const response = await getMockServiceRecords();
    const selectedRecord = await getMockServiceRecord(createdRecord.id);

    expect(createdRecord.referenceNumber).toMatch(/^CSR-MOCK-\d{4}$/);
    expect(response.items[0]).toMatchObject({
      id: createdRecord.id,
      applicantName: 'Marta Garcia',
      status: 'SUBMITTED',
    });
    expect(selectedRecord).toEqual(createdRecord);
  });

  it('persists mock batch status updates and reports invalid records', async () => {
    const submittedResponse = await getMockServiceRecords({ status: 'SUBMITTED', pageSize: 1 });
    const completedResponse = await getMockServiceRecords({ status: 'COMPLETED', pageSize: 1 });
    const submittedRecord = submittedResponse.items[0];
    const completedRecord = completedResponse.items[0];

    const response = await updateMockServiceRecordStatuses({
      recordIds: [submittedRecord.id, completedRecord.id, 'missing-record'],
      status: 'UNDER_REVIEW',
    });
    const updatedRecord = await getMockServiceRecord(submittedRecord.id);

    expect(response.updatedRecords).toEqual([{ ...submittedRecord, status: 'UNDER_REVIEW' }]);
    expect(response.errors).toEqual([
      {
        recordId: completedRecord.id,
        message: 'Only submitted records can be marked as under review.',
      },
      {
        recordId: 'missing-record',
        message: 'Record not found.',
      },
    ]);
    expect(response.meta.statusCounts.UNDER_REVIEW).toBeGreaterThan(submittedResponse.meta.statusCounts.UNDER_REVIEW);
    expect(updatedRecord.status).toBe('UNDER_REVIEW');
  });

  it('simulates document upload progress', async () => {
    const progressEvents: number[] = [];
    const file = new File(['mock document'], 'identity.pdf', { type: 'application/pdf' });

    const document = await uploadMockSupportingDocument(file, (progress) => {
      progressEvents.push(progress);
    });

    expect(progressEvents).toEqual([25, 60, 100]);
    expect(document).toMatchObject({
      fileName: 'identity.pdf',
      fileSize: file.size,
      fileType: 'application/pdf',
    });
  });
});
