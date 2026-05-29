/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsAvatar from './AgdsAvatar.vue';

describe('AgdsAvatar', () => {
  it('renders initials from the supplied name', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsAvatar },
      template: '<AgdsAvatar name="Alex Citizen" tone="action" size="lg" aria-label="Alex Citizen" />',
    }).mount(root);

    expect(root.querySelector('.se-avatar')?.textContent?.trim()).toBe('AC');
    expect(root.querySelector('.se-avatar')?.classList.contains('se-avatar--action')).toBe(true);
    expect(root.querySelector('.se-avatar')?.classList.contains('se-avatar--lg')).toBe(true);
    expect(root.querySelector('.se-avatar')?.getAttribute('aria-label')).toBe('Alex Citizen');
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
