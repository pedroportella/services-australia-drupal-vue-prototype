/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsFeatureLinkList, { type AgdsFeatureLink } from './AgdsFeatureLinkList.vue';

const links: AgdsFeatureLink[] = [
  {
    label: 'Apply for a service record',
    href: '/records/new',
    description: 'Start a new request and upload supporting documents.',
  },
  {
    label: 'Review submitted records',
    href: '/records',
  },
];

describe('AgdsFeatureLinkList', () => {
  it('renders feature links with descriptions and stretched link affordance', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsFeatureLinkList },
      data: () => ({ links }),
      template: '<AgdsFeatureLinkList :links="links" />',
    }).mount(root);

    expect(root.querySelectorAll('.se-feature-link-list__item')).toHaveLength(2);
    expect(root.querySelector('.se-feature-link-list__link')?.getAttribute('href')).toBe('/records/new');
    expect(root.querySelector('.se-feature-link-list__description')?.textContent).toBe(
      'Start a new request and upload supporting documents.',
    );
    expect(root.querySelector('.se-feature-link-list__arrow')?.getAttribute('aria-hidden')).toBe('true');
  });
});
