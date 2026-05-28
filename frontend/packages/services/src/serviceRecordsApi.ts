import type { ServiceRecord, ServiceRecordDraft, ServiceRecordSummary, SupportingDocument } from './serviceRecordTypes';
import { createMockServiceRecord, getMockServiceRecord, getMockServiceRecords, uploadMockSupportingDocument } from './mockServiceRecordsApi';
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

export async function getServiceRecords(): Promise<ServiceRecordSummary[]> {
  const runtimeConfig = getRuntimeConfig();

  if (runtimeConfig.mockApi) {
    return getMockServiceRecords();
  }

  const response = await fetch(`${runtimeConfig.apiBaseUrl}/service-records`);
  return readJsonResponse<ServiceRecordSummary[]>(response, 'Unable to load service records.');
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
