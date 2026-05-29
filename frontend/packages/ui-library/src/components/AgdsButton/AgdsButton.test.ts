/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsButton from './AgdsButton.vue';

describe('AgdsButton', () => {
  it('renders as a link when href is provided', () => {
    const root = document.createElement('div');
    createApp(AgdsButton, { href: '/records/new' }).mount(root);

    const link = root.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/records/new');
    expect(link?.classList.contains('se-button')).toBe(true);
  });

  it('supports AgDS button variants, sizes, block mode and icons', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsButton },
      template: '<AgdsButton variant="tertiary" size="sm" block icon-after="chevron-down">Open</AgdsButton>',
    }).mount(root);

    const button = root.querySelector('button');

    expect(button?.classList.contains('se-button--tertiary')).toBe(true);
    expect(button?.classList.contains('se-button--sm')).toBe(true);
    expect(button?.classList.contains('se-button--block')).toBe(true);
    expect(root.querySelector('.se-button__icon')).not.toBeNull();
  });

  it('disables the control and renders a spinner while loading', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsButton },
      template: '<AgdsButton loading>Saving</AgdsButton>',
    }).mount(root);

    expect(root.querySelector('button')?.hasAttribute('disabled')).toBe(true);
    expect(root.querySelector('.se-button__spinner')).not.toBeNull();
  });
});
