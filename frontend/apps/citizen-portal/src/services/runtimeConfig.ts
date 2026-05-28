export interface RuntimeConfig {
  apiBaseUrl: string;
  environmentLabel: string;
  mockApi: boolean;
}

interface WindowRuntimeConfig {
  apiBaseUrl?: string;
  environmentLabel?: string;
  mockApi?: boolean;
}

declare global {
  interface Window {
    seRuntimeConfig?: WindowRuntimeConfig;
  }
}

const defaultApiBaseUrl = '/api';

export function getRuntimeConfig(): RuntimeConfig {
  const config = typeof window === 'undefined' ? undefined : window.seRuntimeConfig;
  const viteMockApi = import.meta.env.VITE_USE_MOCK_API === 'true';
  const mockApi = viteMockApi || config?.mockApi === true || config?.apiBaseUrl === 'mock';
  const apiBaseUrl = mockApi ? 'mock' : normalizeApiBaseUrl(config?.apiBaseUrl ?? import.meta.env.VITE_API_BASE_URL);

  return {
    apiBaseUrl,
    environmentLabel: cleanLabel(config?.environmentLabel) ?? (mockApi ? 'Frontend mock mode' : 'Backend API mode'),
    mockApi,
  };
}

function normalizeApiBaseUrl(value: string | undefined): string {
  const trimmed = value?.trim();

  if (!trimmed) {
    return defaultApiBaseUrl;
  }

  return trimmed.replace(/\/+$/, '');
}

function cleanLabel(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

