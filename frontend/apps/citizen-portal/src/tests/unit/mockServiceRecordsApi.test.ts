import { describe, expect, it } from 'vitest';
import {
  MOCK_SUBMITTED_SERVICE_RECORDS,
  createMockServiceRecord,
  emptyServiceRecordDraft,
  getMockServiceRecord,
  getMockServiceRecords,
  uploadMockSupportingDocument,
} from '@se/services';

describe('mock service records API', () => {
  it('starts mock mode with enough submitted records for list pagination work', async () => {
    const response = await getMockServiceRecords();

    expect(MOCK_SUBMITTED_SERVICE_RECORDS).toHaveLength(24);
    expect(response.meta.totalItems).toBeGreaterThanOrEqual(24);
    expect(response.items).toHaveLength(10);
    expect(new Set(response.items.map((record) => record.status))).toEqual(new Set(['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED']));
    expect(response.items[0]).toMatchObject({
      referenceNumber: 'CSR-DEMO-0001',
      applicantName: 'Amelia Nguyen',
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

  it('creates and returns service records without a backend', async () => {
    const draft = emptyServiceRecordDraft();
    draft.applicant.firstName = 'Alex';
    draft.applicant.lastName = 'Citizen';
    draft.applicant.dateOfBirth = '1990-01-01';
    draft.contact.email = 'alex.citizen@example.gov.au';
    draft.contact.phone = '0400000000';
    draft.contact.residentialAddress = '1 Mock Street, Brisbane';

    const createdRecord = await createMockServiceRecord(draft);
    const response = await getMockServiceRecords();
    const selectedRecord = await getMockServiceRecord(createdRecord.id);

    expect(createdRecord.referenceNumber).toMatch(/^CSR-MOCK-\d{4}$/);
    expect(response.items[0]).toMatchObject({
      id: createdRecord.id,
      applicantName: 'Alex Citizen',
      status: 'SUBMITTED',
    });
    expect(selectedRecord).toEqual(createdRecord);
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
