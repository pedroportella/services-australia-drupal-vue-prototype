import { createApp } from 'vue';
import { nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTable from './AgdsTable.vue';
import AgdsTableActionMenu from './AgdsTableActionMenu.vue';
import AgdsTableAnnouncement from './AgdsTableAnnouncement.vue';
import AgdsTableBatchActionsBar from './AgdsTableBatchActionsBar.vue';
import AgdsTableBatchActionsTitle from './AgdsTableBatchActionsTitle.vue';
import AgdsTableSortHeader from './AgdsTableSortHeader.vue';

const TableContentFixture = {
  components: { AgdsTable },
  template: '<AgdsTable><tbody><tr><td>Reference</td></tr></tbody></AgdsTable>',
};

const TableMetadataFixture = {
  components: { AgdsTable },
  template: '<AgdsTable caption="Showing 2 records" caption-description="Column headers with buttons are sortable." aria-label="Submitted records" :row-count="2"><tbody><tr><td>Reference</td></tr></tbody></AgdsTable>',
};

const SortHeaderFixture = {
  components: { AgdsTableSortHeader },
  data: () => ({ sorted: '' }),
  template: `
    <table>
      <thead>
        <tr>
          <AgdsTableSortHeader
            label="Reference"
            column-key="referenceNumber"
            sort-key="referenceNumber"
            sort-direction="ascending"
            @sort="sorted = $event"
          />
        </tr>
      </thead>
    </table>
  `,
};

const ActionMenuFixture = {
  components: { AgdsTableActionMenu },
  template: `
    <AgdsTableActionMenu
      id="record-actions"
      button-label="Actions for record CSR-1001"
      :actions="[{ label: 'View record', href: '/records/1', icon: 'records' }]"
    />
  `,
};

const BatchActionsFixture = {
  components: { AgdsTableBatchActionsBar, AgdsTableBatchActionsTitle },
  template: `
    <AgdsTableBatchActionsBar>
      <AgdsTableBatchActionsTitle>2 records selected</AgdsTableBatchActionsTitle>
      <button type="button">Apply action</button>
    </AgdsTableBatchActionsBar>
  `,
};

const AnnouncementFixture = {
  components: { AgdsTableAnnouncement },
  template: '<AgdsTableAnnouncement message="Sorted by applicant ascending." />',
};

describe('AgdsTable', () => {
  it('renders table content through the default slot', () => {
    const root = document.createElement('div');

    createApp(TableContentFixture).mount(root);

    expect(root.querySelector('.se-table__table td')?.textContent).toBe('Reference');
  });

  it('renders table metadata for list pages', async () => {
    const root = document.createElement('div');

    createApp(TableMetadataFixture).mount(root);
    await nextTick();

    const scroller = root.querySelector('.se-table__scroller');

    expect(scroller?.getAttribute('data-table-scroller')).toBe('');
    expect(scroller?.getAttribute('role')).toBe('region');
    expect(scroller?.getAttribute('tabindex')).toBe('-1');
    expect(scroller?.getAttribute('aria-label')).toBe('Table Showing 2 records');
    expect(scroller?.hasAttribute('aria-describedby')).toBe(false);
    expect(root.querySelector('table')?.getAttribute('aria-label')).toBe('Submitted records');
    expect(root.querySelector('table')?.getAttribute('aria-rowcount')).toBe('2');
    expect(root.querySelector('caption')?.textContent).toContain('Showing 2 records');
    expect(root.querySelector('caption .visually-hidden')?.textContent).toBe('Column headers with buttons are sortable.');
    expect(root.querySelector('.se-table__scroll-hint')).toBeNull();
  });

  it('makes the scroller focusable and describes the scroll hint only when the table overflows', async () => {
    const root = document.createElement('div');

    createApp(TableMetadataFixture).mount(root);
    await nextTick();

    const scroller = root.querySelector('.se-table__scroller') as HTMLElement;

    Object.defineProperty(scroller, 'clientWidth', { configurable: true, value: 320 });
    Object.defineProperty(scroller, 'scrollWidth', { configurable: true, value: 640 });

    window.dispatchEvent(new Event('resize'));
    await nextTick();

    expect(scroller.getAttribute('tabindex')).toBe('0');
    expect(scroller.getAttribute('aria-describedby')).toBe(root.querySelector('.se-table__scroll-hint')?.id);
    expect(root.querySelector('.se-table__scroll-hint')?.textContent).toBe('Scroll horizontally to see more table columns.');
  });

  it('renders sortable header semantics and emits sort requests', () => {
    const root = document.createElement('div');
    const app = createApp(SortHeaderFixture);
    const instance = app.mount(root) as unknown as { sorted: string };

    const header = root.querySelector('th');
    const button = root.querySelector('button');

    expect(header?.getAttribute('aria-sort')).toBe('ascending');
    expect(button?.textContent).toContain('Reference');

    button!.dispatchEvent(new Event('click'));

    expect(instance.sorted).toBe('referenceNumber');
  });

  it('renders a row action dropdown with labelled links', async () => {
    const root = document.createElement('div');

    createApp(ActionMenuFixture).mount(root);

    const button = root.querySelector('button');

    expect(button?.getAttribute('aria-label')).toBe('Actions for record CSR-1001');
    expect(button?.textContent).toContain('Actions');

    button?.click();
    await nextTick();

    const link = root.querySelector('a[role="menuitem"]');

    expect(root.querySelector('[role="menu"]')).not.toBeNull();
    expect(link?.textContent).toContain('View record');
    expect(link?.getAttribute('href')).toBe('/records/1');
    expect(root.querySelector('.se-dropdown-menu__item-icon')).not.toBeNull();
  });

  it('renders batch actions content for selected rows', () => {
    const root = document.createElement('div');

    createApp(BatchActionsFixture).mount(root);

    expect(root.querySelector('.se-table__batch-actions-bar')).not.toBeNull();
    expect(root.querySelector('.se-table__batch-actions-title')?.textContent).toContain('2 records selected');
    expect(root.querySelector('button')?.textContent).toBe('Apply action');
  });

  it('renders a polite table announcement region', () => {
    const root = document.createElement('div');

    createApp(AnnouncementFixture).mount(root);

    const announcement = root.querySelector('.se-table__announcement');

    expect(announcement?.getAttribute('aria-live')).toBe('polite');
    expect(announcement?.getAttribute('aria-atomic')).toBe('true');
    expect(announcement?.textContent).toBe('Sorted by applicant ascending.');
  });
});
