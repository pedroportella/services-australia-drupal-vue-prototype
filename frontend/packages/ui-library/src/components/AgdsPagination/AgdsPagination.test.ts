/* eslint-disable vue/one-component-per-file */
import { createApp, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsPagination from './AgdsPagination.vue';

describe('AgdsPagination', () => {
  it('renders page controls, current page semantics and item range text', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPagination },
      template: '<AgdsPagination :current-page="2" :total-items="24" :page-size="10" plural-noun="records" />',
    }).mount(root);

    expect(root.querySelector('nav')?.getAttribute('aria-label')).toBe('Pagination');
    expect(root.querySelector('.se-pagination__status')?.textContent).toContain('11 – 20 of 24 records');
    expect(root.querySelector('.se-pagination__status')?.getAttribute('role')).toBe('status');
    expect(root.querySelector('[aria-current="page"]')?.textContent).toBe('2');
    expect(root.querySelector('[aria-label="Go to page 3"]')).not.toBeNull();
    expect(
      root.querySelector('[aria-label="Go to previous page"] .se-pagination__direction-icon path')?.getAttribute('d'),
    ).toBe('M19 12H5');
    expect(
      root.querySelector('[aria-label="Go to next page"] .se-pagination__direction-icon path')?.getAttribute('d'),
    ).toBe('M5 12h14');
    expect(root.querySelector('select')?.value).toBe('10');
    expect(root.querySelector('label')?.textContent).toContain('Items per page');
  });

  it('emits page updates from next, previous and page buttons', async () => {
    const root = document.createElement('div');
    const app = createApp({
      components: { AgdsPagination },
      data: () => ({ page: 1 }),
      template: '<AgdsPagination v-model:current-page="page" :total-items="24" :page-size="10" plural-noun="records" />',
    });
    const instance = app.mount(root) as unknown as { page: number };

    root.querySelector('[aria-label="Go to next page"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(instance.page).toBe(2);

    root.querySelector('[aria-label="Go to page 3"]')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(instance.page).toBe(3);

    root.querySelectorAll('button')[0]?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(instance.page).toBe(2);
  });

  it('keeps range text and items-per-page visible when all items fit on one page', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPagination },
      template: '<AgdsPagination :current-page="1" :total-items="8" :page-size="10" plural-noun="records" />',
    }).mount(root);

    expect(root.querySelector('.se-pagination__status')?.textContent).toContain('1 – 8 of 8 records');
    expect(root.querySelector('select')?.value).toBe('10');
    expect(root.querySelector('[aria-current="page"]')?.textContent).toBe('1');
    expect(root.querySelector('[aria-label="Go to previous page"]')).toBeNull();
    expect(root.querySelector('[aria-label="Go to next page"]')).toBeNull();
  });

  it('omits the next control on the last page and keeps previous navigation available', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPagination },
      template: '<AgdsPagination :current-page="3" :total-items="24" :page-size="10" plural-noun="records" />',
    }).mount(root);

    expect(root.querySelector('.se-pagination__status')?.textContent).toContain('21 – 24 of 24 records');
    expect(root.querySelector('[aria-current="page"]')?.textContent).toBe('3');
    expect(root.querySelector('[aria-label="Go to previous page"]')).not.toBeNull();
    expect(root.querySelector('[aria-label="Go to next page"]')).toBeNull();
  });

  it('does not render when there are no items', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPagination },
      template: '<AgdsPagination :current-page="1" :total-items="0" :page-size="10" plural-noun="records" />',
    }).mount(root);

    expect(root.querySelector('.se-pagination')).toBeNull();
  });

  it('renders ellipses and emits page-size updates', async () => {
    const root = document.createElement('div');
    const app = createApp({
      components: { AgdsPagination },
      data: () => ({ pageSize: 10 }),
      template: '<AgdsPagination :current-page="5" :total-items="100" :page-size="pageSize" @update:page-size="pageSize = $event" />',
    });
    const instance = app.mount(root) as unknown as { pageSize: number };

    expect(root.querySelector('.se-pagination__separator')?.getAttribute('aria-label')).toContain('Pages 2 to 3 are hidden');

    const select = root.querySelector('select') as HTMLSelectElement;
    select.value = '20';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    await nextTick();

    expect(instance.pageSize).toBe(20);
  });
});
