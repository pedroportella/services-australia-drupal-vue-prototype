import { describe, expect, it } from 'vitest';
import { formatServiceRecordDate, formatServiceRecordStatus } from './serviceRecordConstants';

describe('service record constants', () => {
  it('formats service record statuses', () => {
    expect(formatServiceRecordStatus('UNDER_REVIEW')).toBe('Under review');
    expect(formatServiceRecordStatus('UNKNOWN')).toBe('UNKNOWN');
  });

  it('formats submitted dates as stable human-readable UTC dates', () => {
    expect(formatServiceRecordDate('2026-05-30T00:00:00.000Z')).toBe('30 May 2026');
    expect(formatServiceRecordDate('2026-05-30')).toBe('30 May 2026');
  });

  it('handles missing and invalid submitted dates', () => {
    expect(formatServiceRecordDate()).toBe('Not available');
    expect(formatServiceRecordDate('not-a-date')).toBe('Not available');
  });
});
