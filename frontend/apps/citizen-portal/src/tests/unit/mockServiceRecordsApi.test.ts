import { describe, expect, it } from 'vitest';
import { createMockServiceRecord, getMockServiceRecord, getMockServiceRecords, uploadMockSupportingDocument } from '@/services/mockServiceRecordsApi';
import { emptyDraft } from '@/stores/serviceRecordStore';

describe('mock service records API', () => {
  it('creates and returns service records without a backend', async () => {
    const draft = emptyDraft();
    draft.applicant.firstName = 'Alex';
    draft.applicant.lastName = 'Citizen';
    draft.applicant.dateOfBirth = '1990-01-01';
    draft.contact.email = 'alex.citizen@example.gov.au';
    draft.contact.phone = '0400000000';
    draft.contact.residentialAddress = '1 Mock Street, Brisbane';

    const createdRecord = await createMockServiceRecord(draft);
    const summaries = await getMockServiceRecords();
    const selectedRecord = await getMockServiceRecord(createdRecord.id);

    expect(createdRecord.referenceNumber).toMatch(/^CSR-MOCK-\d{4}$/);
    expect(summaries[0]).toMatchObject({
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
