/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsDivider from './AgdsDivider.vue';

describe('AgdsDivider', () => {
  it('renders a muted divider hidden from assistive technologies by default', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsDivider },
      template: '<AgdsDivider />',
    }).mount(root);

    expect(root.querySelector('.se-divider')?.getAttribute('aria-hidden')).toBe('true');
  });
});
