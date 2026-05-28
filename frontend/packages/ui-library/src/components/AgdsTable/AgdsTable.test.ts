import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTable from './AgdsTable.vue';

describe('AgdsTable', () => {
  it('renders table content through the default slot', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsTable },
      template: '<AgdsTable><tbody><tr><td>Reference</td></tr></tbody></AgdsTable>',
    }).mount(root);

    expect(root.querySelector('.se-table__table td')?.textContent).toBe('Reference');
  });
});
