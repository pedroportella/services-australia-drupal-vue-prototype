import type {
  ServiceRecord,
  ServiceRecordBatchStatusError,
  ServiceRecordBatchStatusRequest,
  ServiceRecordBatchStatusResponse,
  ServiceRecordDraft,
  ServiceRecordListMeta,
  ServiceRecordListQuery,
  ServiceRecordListResponse,
  ServiceRecordStatusCounts,
  ServiceRecordSummary,
  SupportingDocument,
} from './serviceRecordTypes';
import { createMockSubmittedServiceRecords } from './mockSubmittedRecords';

const mockRecordsStorageKey = 'citizen-service-record-mock-records';
const publicListStatuses = new Set(['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED']);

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

function countStatuses(summaries: ServiceRecordSummary[]): ServiceRecordStatusCounts {
  return summaries.reduce<ServiceRecordStatusCounts>(
    (counts, record) => {
      if (record.status === 'DRAFT') {
        return counts;
      }

      counts.all += 1;
      counts[record.status] += 1;

      return counts;
    },
    {
      all: 0,
      SUBMITTED: 0,
      UNDER_REVIEW: 0,
      COMPLETED: 0,
    },
  );
}

function isPublicListRecord(record: ServiceRecord) {
  return publicListStatuses.has(record.status);
}

function matchesSearch(record: ServiceRecord, search: string) {
  if (!search) {
    return true;
  }

  return [
    record.referenceNumber,
    record.applicantName,
    record.id,
    record.contact.email,
  ].some((value) => value.toLowerCase().includes(search));
}

function createListMeta(summaries: ServiceRecordSummary[], query: ServiceRecordListQuery = {}): ServiceRecordListMeta {
  const page = Math.max(query.page ?? 1, 1);
  const pageSize = Math.max(query.pageSize ?? 10, 1);

  return {
    totalItems: summaries.length,
    totalAllItems: records.filter(isPublicListRecord).length,
    page,
    pageSize,
    totalPages: Math.max(Math.ceil(summaries.length / pageSize), 1),
    statusCounts: countStatuses(summaries),
  };
}

function compareRecords(left: ServiceRecordSummary, right: ServiceRecordSummary, query: ServiceRecordListQuery) {
  const sort = query.sort ?? 'submittedAt';
  const direction = query.direction ?? 'descending';
  const leftValue = sort === 'status' ? left.status : left[sort] ?? '';
  const rightValue = sort === 'status' ? right.status : right[sort] ?? '';
  const comparison = leftValue.localeCompare(rightValue, undefined, { numeric: true, sensitivity: 'base' });

  if (comparison !== 0) {
    return direction === 'ascending' ? comparison : comparison * -1;
  }

  return left.id.localeCompare(right.id, undefined, { numeric: true, sensitivity: 'base' });
}

export async function getMockServiceRecords(query: ServiceRecordListQuery = {}): Promise<ServiceRecordListResponse> {
  const page = Math.max(query.page ?? 1, 1);
  const pageSize = Math.max(query.pageSize ?? 10, 1);
  const search = query.search?.trim().toLowerCase() ?? '';
  const searchedRecords = records.filter(isPublicListRecord).filter((record) => matchesSearch(record, search)).map(toSummary);
  const statusCounts = countStatuses(searchedRecords);
  const filteredRecords = query.status
    ? searchedRecords.filter((record) => record.status === query.status)
    : searchedRecords;
  const sortedRecords = [...filteredRecords].sort((left, right) => compareRecords(left, right, query));
  const start = (page - 1) * pageSize;
  const items = sortedRecords.slice(start, start + pageSize);

  return {
    items,
    meta: {
      ...createListMeta(sortedRecords, { page, pageSize }),
      statusCounts,
    },
  };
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

export async function updateMockServiceRecordStatuses(
  payload: ServiceRecordBatchStatusRequest,
): Promise<ServiceRecordBatchStatusResponse> {
  const recordIds = [...new Set(payload.recordIds)];
  const updatedRecords: ServiceRecordSummary[] = [];
  const errors: ServiceRecordBatchStatusError[] = [];

  recordIds.forEach((recordId) => {
    const recordIndex = records.findIndex((record) => record.id === recordId);
    const record = records[recordIndex];

    if (!record) {
      errors.push({ recordId, message: 'Record not found.' });
      return;
    }

    if (payload.status === 'UNDER_REVIEW' && record.status !== 'SUBMITTED') {
      errors.push({ recordId, message: 'Only submitted records can be marked as under review.' });
      return;
    }

    const updatedRecord: ServiceRecord = { ...record, status: payload.status };
    records[recordIndex] = updatedRecord;
    updatedRecords.push(toSummary(updatedRecord));
  });

  if (updatedRecords.length) {
    persistRecords();
  }

  return {
    updatedRecords,
    errors,
    meta: createListMeta(records.map(toSummary)),
  };
}

export async function uploadMockSupportingDocument(file: File, onProgress: (progress: number) => void): Promise<SupportingDocument> {
  for (const progress of [25, 60, 100]) {
    await wait(40);
    onProgress(progress);
  }

  return createMockDocument(file);
}
