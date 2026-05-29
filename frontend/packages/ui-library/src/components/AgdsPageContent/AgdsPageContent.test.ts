/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsPageContent from './AgdsPageContent.vue';

describe('AgdsPageContent', () => {
  it('renders a constrained semantic page content wrapper', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPageContent },
      template:
        '<AgdsPageContent as="section" labelledby="page-heading"><h1 id="page-heading">Dashboard</h1></AgdsPageContent>',
    }).mount(root);

    const section = root.querySelector('section');

    expect(section?.classList.contains('se-page-content')).toBe(true);
    expect(section?.classList.contains('se-page-content--container')).toBe(true);
    expect(section?.getAttribute('aria-labelledby')).toBe('page-heading');
  });

  it('supports body text width when the content should stay narrow', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPageContent },
      template: '<AgdsPageContent max-width="bodyText">Help text</AgdsPageContent>',
    }).mount(root);

    expect(root.querySelector('.se-page-content--bodyText')?.textContent).toBe('Help text');
  });
});
