import type { ServiceRecord, ServiceRecordDraft, ServiceRecordSummary } from '@/features/service-records/types/serviceRecord';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

async function readJsonResponse<T>(response: Response, fallbackMessage: string): Promise<T> {
  if (!response.ok) {
    let message = fallbackMessage;

    try {
      const payload = (await response.json()) as { message?: string; errors?: Record<string, string> };
      const validationErrors = payload.errors ? Object.values(payload.errors).join(' ') : '';
      message = [payload.message, validationErrors].filter(Boolean).join(' ') || fallbackMessage;
    } catch {
      message = fallbackMessage;
    }

    throw new Error(message);
  }

  return response.json() as Promise<T>;
}

export async function getServiceRecords(): Promise<ServiceRecordSummary[]> {
  const response = await fetch(`${apiBaseUrl}/service-records`);
  return readJsonResponse<ServiceRecordSummary[]>(response, 'Unable to load service records.');
}

export async function getServiceRecord(id: string): Promise<ServiceRecord> {
  const response = await fetch(`${apiBaseUrl}/service-records/${id}`);
  return readJsonResponse<ServiceRecord>(response, 'Unable to load service record.');
}

export async function createServiceRecord(payload: ServiceRecordDraft): Promise<ServiceRecord> {
  const response = await fetch(`${apiBaseUrl}/service-records`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return readJsonResponse<ServiceRecord>(response, 'Unable to create service record.');
}
