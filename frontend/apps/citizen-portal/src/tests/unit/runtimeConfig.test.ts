import { afterEach, describe, expect, it } from 'vitest';
import { getRuntimeConfig } from '@/services/runtimeConfig';

describe('runtime config', () => {
  afterEach(() => {
    window.seRuntimeConfig = undefined;
  });

  it('uses frontend mock mode when the runtime config points at mock', () => {
    window.seRuntimeConfig = {
      apiBaseUrl: 'mock',
      environmentLabel: 'Frontend mock mode',
      mockApi: true,
    };

    expect(getRuntimeConfig()).toEqual({
      apiBaseUrl: 'mock',
      environmentLabel: 'Frontend mock mode',
      mockApi: true,
    });
  });

  it('normalises backend API URLs from runtime config', () => {
    window.seRuntimeConfig = {
      apiBaseUrl: 'http://localhost:8080/api/',
      environmentLabel: 'Docker API mode',
      mockApi: false,
    };

    expect(getRuntimeConfig()).toEqual({
      apiBaseUrl: 'http://localhost:8080/api',
      environmentLabel: 'Docker API mode',
      mockApi: false,
    });
  });
});
