/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsCardGrid from './AgdsCardGrid.vue';

describe('AgdsCardGrid', () => {
  it('renders a labelled list grid with the default two-column class', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsCardGrid },
      template:
        '<AgdsCardGrid aria-label="Service actions"><li>Create</li><li>Review</li></AgdsCardGrid>',
    }).mount(root);

    const grid = root.querySelector('ul');

    expect(grid?.classList.contains('se-card-grid')).toBe(true);
    expect(grid?.classList.contains('se-card-grid--2')).toBe(true);
    expect(grid?.getAttribute('aria-label')).toBe('Service actions');
    expect(grid?.children).toHaveLength(2);
  });

  it('supports a div container for non-list card groups', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsCardGrid },
      template: '<AgdsCardGrid as="div" :columns="3"><article>Card</article></AgdsCardGrid>',
    }).mount(root);

    expect(root.querySelector('div.se-card-grid--3 article')?.textContent).toBe('Card');
  });
});
