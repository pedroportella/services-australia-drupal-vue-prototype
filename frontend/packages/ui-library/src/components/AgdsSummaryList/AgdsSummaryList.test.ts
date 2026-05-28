import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsSummaryList from './AgdsSummaryList.vue';

describe('AgdsSummaryList', () => {
  it('renders term and description pairs', () => {
    const root = document.createElement('div');

    createApp(AgdsSummaryList, {
      items: [{ term: 'Status', description: 'Submitted' }],
    }).mount(root);

    expect(root.querySelector('dt')?.textContent).toBe('Status');
    expect(root.querySelector('dd')?.textContent).toBe('Submitted');
  });
});
