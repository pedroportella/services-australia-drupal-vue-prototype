import type { ServiceRecord, ServiceRecordDraft, ServiceRecordSummary, SupportingDocument } from './serviceRecordTypes';
import { createMockSubmittedServiceRecords } from './mockSubmittedRecords';

const mockRecordsStorageKey = 'citizen-service-record-mock-records';

let sequence = 1;
let records: ServiceRecord[] = loadStoredRecords();

function isBrowser() {
  return typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined';
}

function loadStoredRecords(): ServiceRecord[] {
  if (!isBrowser()) {
    return createMockSubmittedServiceRecords();
  }

  const storedRecords = window.sessionStorage.getItem(mockRecordsStorageKey);

  if (!storedRecords) {
    return createMockSubmittedServiceRecords();
  }

  try {
    return JSON.parse(storedRecords) as ServiceRecord[];
  } catch {
    window.sessionStorage.removeItem(mockRecordsStorageKey);
    return createMockSubmittedServiceRecords();
  }
}

function persistRecords() {
  if (!isBrowser()) {
    return;
  }

  window.sessionStorage.setItem(mockRecordsStorageKey, JSON.stringify(records));
}

function toSummary(record: ServiceRecord): ServiceRecordSummary {
  return {
    id: record.id,
    referenceNumber: record.referenceNumber,
    applicantName: record.applicantName,
    status: record.status,
    submittedAt: record.submittedAt,
  };
}

function createReferenceNumber() {
  const reference = `CSR-MOCK-${String(sequence).padStart(4, '0')}`;
  sequence += 1;
  return reference;
}

function createSubmittedRecord(payload: ServiceRecordDraft): ServiceRecord {
  const referenceNumber = createReferenceNumber();

  return {
    id: referenceNumber.toLowerCase(),
    referenceNumber,
    applicantName: `${payload.applicant.firstName} ${payload.applicant.lastName}`.trim(),
    status: 'SUBMITTED',
    submittedAt: new Date().toISOString(),
    applicant: payload.applicant,
    contact: payload.contact,
    relatedParties: payload.relatedParties,
    supportingDocuments: payload.supportingDocuments,
  };
}

function createMockDocument(file: File): SupportingDocument {
  const uploadedAt = new Date().toISOString();

  return {
    fileName: file.name,
    category: '',
    fileId: `mock-file-${Date.now()}`,
    mediaId: `mock-media-${Date.now()}`,
    url: '#',
    fileSize: file.size,
    fileType: file.type || 'application/octet-stream',
    uploadedAt,
  };
}

function wait(milliseconds: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds);
  });
}

export async function getMockServiceRecords(): Promise<ServiceRecordSummary[]> {
  return records.map(toSummary);
}

export async function getMockServiceRecord(id: string): Promise<ServiceRecord> {
  const record = records.find((item) => item.id === id);

  if (!record) {
    throw new Error('Mock service record not found.');
  }

  return record;
}

export async function createMockServiceRecord(payload: ServiceRecordDraft): Promise<ServiceRecord> {
  const record = createSubmittedRecord(payload);
  records = [record, ...records.filter((existing) => existing.id !== record.id)];
  persistRecords();
  return record;
}

export async function uploadMockSupportingDocument(file: File, onProgress: (progress: number) => void): Promise<SupportingDocument> {
  for (const progress of [25, 60, 100]) {
    await wait(40);
    onProgress(progress);
  }

  return createMockDocument(file);
}
