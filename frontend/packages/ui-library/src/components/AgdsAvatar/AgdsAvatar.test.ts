/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsAvatar from './AgdsAvatar.vue';

describe('AgdsAvatar', () => {
  it('renders initials from the supplied name', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsAvatar },
      template: '<AgdsAvatar name="Marta Garcia" tone="action" size="lg" aria-label="Marta Garcia" />',
    }).mount(root);

    expect(root.querySelector('.se-avatar')?.textContent?.trim()).toBe('MG');
    expect(root.querySelector('.se-avatar')?.classList.contains('se-avatar--action')).toBe(true);
    expect(root.querySelector('.se-avatar')?.classList.contains('se-avatar--lg')).toBe(true);
    expect(root.querySelector('.se-avatar')?.getAttribute('aria-label')).toBe('Marta Garcia');
  });

  it('supports the larger AgDS avatar sizes', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsAvatar },
      template: '<AgdsAvatar name="Charlie Walker" size="xxxl" />',
    }).mount(root);

    expect(root.querySelector('.se-avatar')?.classList.contains('se-avatar--xxxl')).toBe(true);
  });
});
