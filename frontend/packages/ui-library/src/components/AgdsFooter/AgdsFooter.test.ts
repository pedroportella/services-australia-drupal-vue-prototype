/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsFooter from './AgdsFooter.vue';

describe('AgdsFooter', () => {
  it('renders streamlined footer links and required text blocks', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsFooter },
      data: () => ({
        links: [
          { href: '/accessibility', label: 'Accessibility' },
          { href: '/privacy', label: 'Privacy' },
        ],
      }),
      template: '<AgdsFooter :links="links" copyright="© 2026 Test service" />',
    }).mount(root);

    expect(root.querySelector('.se-footer__nav')?.getAttribute('aria-label')).toBe('footer');
    expect(root.querySelectorAll('.se-footer__link').length).toBe(2);
    expect(root.querySelector('.se-footer__divider')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.textContent).toContain('traditional owners of country');
    expect(root.textContent).toContain('© 2026 Test service');
  });

  it('renders the app-layout footer variant on a light app surface', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsFooter },
      data: () => ({
        links: [{ href: '/privacy', label: 'Privacy' }],
      }),
      template: '<AgdsFooter variant="app" :links="links" />',
    }).mount(root);

    const footer = root.querySelector('.se-footer');

    expect(footer?.classList.contains('se-footer--app')).toBe(true);
    expect(footer?.classList.contains('se-footer--dark')).toBe(false);
    expect(root.querySelector('.se-footer__text')?.textContent).toContain('traditional owners');
  });
});
