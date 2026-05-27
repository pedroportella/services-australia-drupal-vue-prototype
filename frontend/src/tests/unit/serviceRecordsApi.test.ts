import { afterEach, describe, expect, it, vi } from 'vitest';
import { ServiceRecordApiError, createServiceRecord } from '@/services/serviceRecordsApi';
import { emptyDraft } from '@/stores/serviceRecordStore';

describe('service records API', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('preserves backend field errors on validation failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            message: 'Validation failed.',
            errors: {
              'contact.email': 'Enter a valid email address.',
            },
          }),
          {
            status: 422,
            headers: {
              'Content-Type': 'application/json',
            },
          },
        ),
      ),
    );

    await expect(createServiceRecord(emptyDraft())).rejects.toMatchObject({
      name: 'ServiceRecordApiError',
      message: 'Validation failed.',
      status: 422,
      errors: {
        'contact.email': 'Enter a valid email address.',
      },
    } satisfies Partial<ServiceRecordApiError>);
  });

  it('uses the fallback message when an error response is not JSON', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(new Response('Service unavailable', { status: 503 })),
    );

    await expect(createServiceRecord(emptyDraft())).rejects.toMatchObject({
      name: 'ServiceRecordApiError',
      message: 'Unable to create service record.',
      status: 503,
      errors: {},
    } satisfies Partial<ServiceRecordApiError>);
  });
});
