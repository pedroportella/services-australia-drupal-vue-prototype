/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTag from './AgdsTag.vue';

describe('AgdsTag', () => {
  it('renders static tag content', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsTag },
      template: '<AgdsTag>CSR-1024</AgdsTag>',
    }).mount(root);

    expect(root.querySelector('.se-tag')?.textContent).toBe('CSR-1024');
    expect(root.querySelector('a')).toBeNull();
  });

  it('renders as a linked tag when href is provided', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsTag },
      template: '<AgdsTag href="/records">Submitted</AgdsTag>',
    }).mount(root);

    expect(root.querySelector('.se-tag__link')?.getAttribute('href')).toBe('/records');
    expect(root.querySelector('.se-tag__link')?.textContent).toBe('Submitted');
  });
});
