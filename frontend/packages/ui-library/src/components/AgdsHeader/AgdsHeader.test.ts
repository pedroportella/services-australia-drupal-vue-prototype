/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsHeader from './AgdsHeader.vue';

describe('AgdsHeader', () => {
  it('renders heading, subline, badge and account content', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsHeader },
      template: `
        <AgdsHeader heading="yourGov" subline="Access government services from one place" badge-label="Beta">
          <template #account><span>Charlie Walker</span></template>
        </AgdsHeader>
      `,
    }).mount(root);

    expect(root.querySelector('.se-header__heading')?.textContent).toContain('yourGov');
    expect(root.querySelector('.se-header__subline')?.textContent).toBe('Access government services from one place');
    expect(root.querySelector('.se-header__badge')?.textContent).toBe('Beta');
    expect(root.querySelector('.se-header__account')?.textContent).toContain('Charlie Walker');
  });

  it('renders the brand as a link when href is provided', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsHeader },
      template: '<AgdsHeader heading="Citizen Service Record" href="/" />',
    }).mount(root);

    expect(root.querySelector('a.se-header__brand')?.getAttribute('href')).toBe('/');
  });
});
