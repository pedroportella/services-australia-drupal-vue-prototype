import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsEmptyState from './AgdsEmptyState.vue';

describe('AgdsEmptyState', () => {
  it('renders empty-state content', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsEmptyState },
      template: `
        <AgdsEmptyState>
          <h3>No results found</h3>
          <p>No records found.</p>
          <div class="se-empty-state__actions">
            <button type="button">Clear filters</button>
          </div>
        </AgdsEmptyState>
      `,
    }).mount(root);

    expect(root.querySelector('.se-empty-state h3')?.textContent).toBe('No results found');
    expect(root.querySelector('.se-empty-state p')?.textContent).toBe('No records found.');
    expect(root.querySelector('.se-empty-state__actions button')?.textContent).toBe('Clear filters');
  });
});
