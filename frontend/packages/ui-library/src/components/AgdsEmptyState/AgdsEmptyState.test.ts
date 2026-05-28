import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsEmptyState from './AgdsEmptyState.vue';

describe('AgdsEmptyState', () => {
  it('renders empty-state content', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsEmptyState },
      template: '<AgdsEmptyState><p>No records found.</p></AgdsEmptyState>',
    }).mount(root);

    expect(root.querySelector('.se-empty-state p')?.textContent).toBe('No records found.');
  });
});
