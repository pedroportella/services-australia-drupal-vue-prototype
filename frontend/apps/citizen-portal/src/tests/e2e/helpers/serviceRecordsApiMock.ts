import type { Page, Route } from '@playwright/test';
import { createMockSubmittedServiceRecords } from '@se/services';
import type {
  ServiceRecord,
  ServiceRecordBatchStatusError,
  ServiceRecordBatchStatusRequest,
  ServiceRecordDraft,
  ServiceRecordListQuery,
  ServiceRecordStatusCounts,
  ServiceRecordSummary,
} from '@se/services';
import { buildUploadedDocument } from '../utils/generateCitizenServiceRecordData';

const publicListStatuses = new Set(['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED']);

interface MockApiState {
  records: ServiceRecord[];
  listRequests: ServiceRecordListQuery[];
  batchStatusRequests: ServiceRecordBatchStatusRequest[];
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

function countStatuses(records: ServiceRecordSummary[]): ServiceRecordStatusCounts {
  return records.reduce<ServiceRecordStatusCounts>(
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

function listRecords(records: ServiceRecord[], url: URL) {
  const query: ServiceRecordListQuery = {
    search: url.searchParams.get('search') ?? undefined,
    status: (url.searchParams.get('status') as ServiceRecordListQuery['status']) ?? undefined,
    sort: (url.searchParams.get('sort') as ServiceRecordListQuery['sort']) ?? undefined,
    direction: (url.searchParams.get('direction') as ServiceRecordListQuery['direction']) ?? undefined,
    page: Number(url.searchParams.get('page') ?? 1),
    pageSize: Number(url.searchParams.get('pageSize') ?? 10),
  };
  const search = query.search?.trim().toLowerCase() ?? '';
  const searchedRecords = records.filter(isPublicListRecord).filter((record) => matchesSearch(record, search)).map(toSummary);
  const statusCounts = countStatuses(searchedRecords);
  const filteredRecords = query.status
    ? searchedRecords.filter((record) => record.status === query.status)
    : searchedRecords;
  const sortedRecords = [...filteredRecords].sort((left, right) => compareRecords(left, right, query));
  const page = Math.max(query.page ?? 1, 1);
  const pageSize = Math.max(query.pageSize ?? 10, 1);
  const start = (page - 1) * pageSize;
  const items = sortedRecords.slice(start, start + pageSize);
  const totalItems = sortedRecords.length;

  return {
    items,
    meta: {
      totalItems,
      totalAllItems: records.filter(isPublicListRecord).length,
      page,
      pageSize,
      totalPages: Math.max(Math.ceil(totalItems / pageSize), 1),
      statusCounts,
    },
  };
}

async function fulfilJson(route: Route, status: number, body: unknown) {
  await route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

function createSubmittedRecord(payload: ServiceRecordDraft, sequence: number): ServiceRecord {
  const suffix = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);

  return {
    id: `csr-e2e-${suffix}-${String(sequence).padStart(4, '0')}`,
    referenceNumber: `CSR-E2E-${String(sequence).padStart(4, '0')}`,
    applicantName: `${payload.applicant.firstName} ${payload.applicant.lastName}`.trim(),
    status: 'SUBMITTED',
    submittedAt: new Date().toISOString(),
    applicant: payload.applicant,
    contact: payload.contact,
    relatedParties: payload.relatedParties,
    supportingDocuments: payload.supportingDocuments,
  };
}

function updateRecordStatuses(records: ServiceRecord[], payload: ServiceRecordBatchStatusRequest) {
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

  return {
    updatedRecords,
    errors,
    meta: listRecords(records, new URL('http://mock.local/api/service-records')).meta,
  };
}

async function getUploadedFileName(route: Route) {
  const fallback = 'identity-e2e.pdf';
  const body = await route.request().postDataBuffer();
  const content = body?.toString('utf8') ?? '';
  const filenameMatch = /filename="([^"]+)"/.exec(content);

  return filenameMatch?.[1] ?? fallback;
}

export async function mockServiceRecordsApi(page: Page) {
  const state: MockApiState = {
    records: createMockSubmittedServiceRecords(),
    listRequests: [],
    batchStatusRequests: [],
  };

  await page.addInitScript(() => {
    window.sessionStorage.clear();
  });

  await page.route('**/api/service-records**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const pathParts = url.pathname.split('/').filter(Boolean);
    const endpoint = pathParts.at(-1);

    if (url.pathname.endsWith('/api/service-records/documents')) {
      if (request.method() !== 'POST') {
        await fulfilJson(route, 405, { message: 'Method not allowed.' });
        return;
      }

      const fileName = await getUploadedFileName(route);
      await fulfilJson(route, 201, buildUploadedDocument(fileName));
      return;
    }

    if (url.pathname.endsWith('/api/service-records/batch-status')) {
      if (request.method() !== 'POST') {
        await fulfilJson(route, 405, { message: 'Method not allowed.' });
        return;
      }

      const payload = request.postDataJSON() as ServiceRecordBatchStatusRequest;
      state.batchStatusRequests.push(payload);
      await fulfilJson(route, 200, updateRecordStatuses(state.records, payload));
      return;
    }

    if (url.pathname.endsWith('/api/service-records')) {
      if (request.method() === 'GET') {
        state.listRequests.push({
          search: url.searchParams.get('search') ?? undefined,
          status: (url.searchParams.get('status') as ServiceRecordListQuery['status']) ?? undefined,
          sort: (url.searchParams.get('sort') as ServiceRecordListQuery['sort']) ?? undefined,
          direction: (url.searchParams.get('direction') as ServiceRecordListQuery['direction']) ?? undefined,
          page: Number(url.searchParams.get('page') ?? 1),
          pageSize: Number(url.searchParams.get('pageSize') ?? 10),
        });
        await fulfilJson(route, 200, listRecords(state.records, url));
        return;
      }

      if (request.method() === 'POST') {
        const payload = request.postDataJSON() as ServiceRecordDraft;
        const record = createSubmittedRecord(payload, state.records.length + 1);
        state.records.unshift(record);
        await fulfilJson(route, 201, record);
        return;
      }
    }

    if (endpoint) {
      const recordIndex = state.records.findIndex((item) => item.id === endpoint);
      const record = state.records[recordIndex];

      if (request.method() === 'GET' && record) {
        await fulfilJson(route, 200, record);
        return;
      }

      if (request.method() === 'DELETE' && recordIndex >= 0) {
        state.records.splice(recordIndex, 1);
        await fulfilJson(route, 200, { deleted: true });
        return;
      }
    }

    await fulfilJson(route, 404, { message: 'Record not found.' });
  });

  return state;
}
