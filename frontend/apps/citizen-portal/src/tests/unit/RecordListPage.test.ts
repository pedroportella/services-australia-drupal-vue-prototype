import { createApp, nextTick } from 'vue';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mockStoreState = vi.hoisted(() => ({
  store: {
    records: [],
    recordListMeta: {
      totalItems: 0,
      totalAllItems: 36,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      statusCounts: {
        all: 36,
        SUBMITTED: 12,
        UNDER_REVIEW: 12,
        COMPLETED: 12,
      },
    },
    loading: false,
    error: null,
    batchProcessing: false,
    loadRecords: vi.fn(),
    markSubmittedRecordsUnderReview: vi.fn(),
  },
}));

vi.mock('@/stores/serviceRecordStore', () => ({
  useServiceRecordStore: () => mockStoreState.store,
}));

const { default: RecordListPage } = await import('@/features/service-records/pages/RecordListPage.vue');

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function mountRecordListPage() {
  const root = document.createElement('div');
  document.body.append(root);

  const app = createApp(RecordListPage);
  app.component('RouterLink', {
    props: ['to'],
    template: '<a :href="to"><slot /></a>',
  });
  app.mount(root);

  return { app, root };
}

function updateSearchInput(root: HTMLElement, value: string) {
  const input = root.querySelector<HTMLInputElement>('#record-search');

  if (!input) {
    throw new Error('Record search input was not rendered.');
  }

  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('RecordListPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockStoreState.store.records = [];
    mockStoreState.store.recordListMeta = {
      totalItems: 0,
      totalAllItems: 36,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      statusCounts: {
        all: 36,
        SUBMITTED: 12,
        UNDER_REVIEW: 12,
        COMPLETED: 12,
      },
    };
    mockStoreState.store.loading = false;
    mockStoreState.store.error = null;
    mockStoreState.store.loadRecords.mockResolvedValue(undefined);
    mockStoreState.store.loadRecords.mockClear();
    window.ResizeObserver = ResizeObserverStub;
  });

  afterEach(() => {
    vi.clearAllTimers();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('debounces record search so typing does not reload on every keypress', async () => {
    const { app, root } = mountRecordListPage();
    await nextTick();

    expect(mockStoreState.store.loadRecords).toHaveBeenCalledTimes(1);

    updateSearchInput(root, 'n');
    updateSearchInput(root, 'ni');
    updateSearchInput(root, 'nin');
    await nextTick();

    expect(mockStoreState.store.loadRecords).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(299);
    expect(mockStoreState.store.loadRecords).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(1);
    await nextTick();

    expect(mockStoreState.store.loadRecords).toHaveBeenCalledTimes(2);
    expect(mockStoreState.store.loadRecords).toHaveBeenLastCalledWith(
      expect.objectContaining({ search: 'nin', page: 1 }),
    );

    app.unmount();
  });

  it('cancels pending search work when the page unmounts', async () => {
    const { app, root } = mountRecordListPage();
    await nextTick();

    updateSearchInput(root, 'marta');
    await nextTick();
    app.unmount();

    await vi.advanceTimersByTimeAsync(300);

    expect(mockStoreState.store.loadRecords).toHaveBeenCalledTimes(1);
  });
});
