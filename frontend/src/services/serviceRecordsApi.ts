import type { ServiceRecordDraft, ServiceRecordSummary } from '@/features/service-records/types/serviceRecord';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api';

export async function getServiceRecords(): Promise<ServiceRecordSummary[]> {
  const response = await fetch(`${apiBaseUrl}/service-records`);

  if (!response.ok) {
    throw new Error('Unable to load service records.');
  }

  return response.json();
}

export async function createServiceRecord(payload: ServiceRecordDraft): Promise<ServiceRecordSummary> {
  const response = await fetch(`${apiBaseUrl}/service-records`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Unable to create service record.');
  }

  return response.json();
}
