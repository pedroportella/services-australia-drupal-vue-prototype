import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTable from './AgdsTable.vue';

const TableContentFixture = {
  components: { AgdsTable },
  template: '<AgdsTable><tbody><tr><td>Reference</td></tr></tbody></AgdsTable>',
};

const TableMetadataFixture = {
  components: { AgdsTable },
  template: '<AgdsTable caption="Showing 2 records" aria-label="Submitted records"><tbody><tr><td>Reference</td></tr></tbody></AgdsTable>',
};

describe('AgdsTable', () => {
  it('renders table content through the default slot', () => {
    const root = document.createElement('div');

    createApp(TableContentFixture).mount(root);

    expect(root.querySelector('.se-table__table td')?.textContent).toBe('Reference');
  });

  it('renders table metadata for list pages', () => {
    const root = document.createElement('div');

    createApp(TableMetadataFixture).mount(root);

    expect(root.querySelector('.se-table')?.getAttribute('data-table-scroller')).toBe('');
    expect(root.querySelector('table')?.getAttribute('aria-label')).toBe('Submitted records');
    expect(root.querySelector('caption')?.textContent).toBe('Showing 2 records');
  });
});
