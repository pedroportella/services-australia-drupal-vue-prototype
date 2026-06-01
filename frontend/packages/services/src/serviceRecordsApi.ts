import type {
  ServiceRecord,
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
import {
  createMockServiceRecord,
  getMockServiceRecord,
  getMockServiceRecords,
  updateMockServiceRecordStatuses,
  uploadMockSupportingDocument,
} from './mockServiceRecordsApi';
import { getRuntimeConfig } from './runtimeConfig';

export class ServiceRecordApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: Record<string, string> = {},
  ) {
    super(message);
    this.name = 'ServiceRecordApiError';
  }
}

async function readJsonResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
  if (!response.ok) {
    let message = fallbackMessage;
    let errors: Record<string, string> = {};

    try {
      const payload = (await response.json()) as { message?: string; errors?: Record<string, string> };
      errors = payload.errors ?? {};
      message = payload.message || fallbackMessage;
    } catch {
      message = fallbackMessage;
    }

    throw new ServiceRecordApiError(message, response.status, errors);
  }

  return response.json() as Promise<T>;
}

function readUploadError(xhr: XMLHttpRequest, fallbackMessage: string) {
  try {
    const payload = JSON.parse(xhr.responseText) as { message?: string };
    return payload.message || fallbackMessage;
  } catch {
    return fallbackMessage;
  }
}

function buildServiceRecordListUrl(apiBaseUrl: string, query: ServiceRecordListQuery) {
  const searchParams = new URLSearchParams();

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }

  if (query.status) {
    searchParams.set('status', query.status);
  }

  if (query.sort) {
    searchParams.set('sort', query.sort);
  }

  if (query.direction) {
    searchParams.set('direction', query.direction);
  }

  if (query.page) {
    searchParams.set('page', String(query.page));
  }

  if (query.pageSize) {
    searchParams.set('pageSize', String(query.pageSize));
  }

  const queryString = searchParams.toString();

  return `${apiBaseUrl}/service-records${queryString ? `?${queryString}` : ''}`;
}

function countStatuses(summaries: ServiceRecordSummary[]): ServiceRecordStatusCounts {
  return summaries.reduce<ServiceRecordStatusCounts>(
    (counts, record) => {
      counts.all += 1;

      if (record.status !== 'DRAFT') {
        counts[record.status] += 1;
      }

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

function fallbackListMeta(items: ServiceRecordSummary[], query: ServiceRecordListQuery): ServiceRecordListMeta {
  const page = Math.max(query.page ?? 1, 1);
  const pageSize = Math.max(query.pageSize ?? (items.length || 1), 1);

  return {
    totalItems: items.length,
    totalAllItems: items.length,
    page,
    pageSize,
    totalPages: Math.max(Math.ceil(items.length / pageSize), 1),
    statusCounts: countStatuses(items),
  };
}

function normaliseServiceRecordListResponse(
  payload: ServiceRecordSummary[] | ServiceRecordListResponse,
  query: ServiceRecordListQuery,
): ServiceRecordListResponse {
  if (Array.isArray(payload)) {
    return {
      items: payload,
      meta: fallbackListMeta(payload, query),
    };
  }

  return payload;
}

export async function getServiceRecords(query: ServiceRecordListQuery = {}): Promise<ServiceRecordListResponse> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return getMockServiceRecords(query);
  }

  const response = await fetch(buildServiceRecordListUrl(runtimeConfig.apiBaseUrl, query));
  const payload = await readJsonResponse<ServiceRecordSummary[] | ServiceRecordListResponse>(
    response,
    'Unable to load service records.',
  );
  return normaliseServiceRecordListResponse(payload, query);
}

export async function getServiceRecord(id: string): Promise<ServiceRecord> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return getMockServiceRecord(id);
  }

  const response = await fetch(`${runtimeConfig.apiBaseUrl}/service-records/${id}`);
  return readJsonResponse<ServiceRecord>(response, 'Unable to load service record.');
}

export async function createServiceRecord(payload: ServiceRecordDraft): Promise<ServiceRecord> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return createMockServiceRecord(payload);
  }

  const response = await fetch(`${runtimeConfig.apiBaseUrl}/service-records`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return readJsonResponse<ServiceRecord>(response, 'Unable to create service record.');
}

export async function updateServiceRecordStatuses(
  payload: ServiceRecordBatchStatusRequest,
): Promise<ServiceRecordBatchStatusResponse> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return updateMockServiceRecordStatuses(payload);
  }

  const response = await fetch(`${runtimeConfig.apiBaseUrl}/service-records/batch-status`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return readJsonResponse<ServiceRecordBatchStatusResponse>(response, 'Unable to update selected service records.');
}

export function uploadSupportingDocument(file: File, onProgress: (progress: number) => void): Promise<SupportingDocument> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return uploadMockSupportingDocument(file, onProgress);
  }

  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText) as SupportingDocument);
        return;
      }

      reject(new Error(readUploadError(xhr, 'Unable to upload supporting document.')));
    });

    xhr.addEventListener('error', () => reject(new Error('Unable to upload supporting document.')));
    xhr.addEventListener('abort', () => reject(new Error('Supporting document upload was cancelled.')));
    xhr.open('POST', `${runtimeConfig.apiBaseUrl}/service-records/documents`);
    xhr.send(formData);
  });
}
