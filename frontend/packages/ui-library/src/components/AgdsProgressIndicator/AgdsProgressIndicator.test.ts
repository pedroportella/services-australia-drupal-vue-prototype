/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsProgressIndicator, { type AgdsProgressIndicatorItem } from './AgdsProgressIndicator.vue';

const items: AgdsProgressIndicatorItem[] = [
  { label: 'Applicant details', status: 'done', href: '#applicant' },
  {
    label: 'Supporting documents',
    status: 'started',
    href: '#documents',
    items: [{ label: 'Add a document', href: '#documents/add' }],
  },
  { label: 'Review and submit', status: 'blocked', href: '#review' },
];

describe('AgdsProgressIndicator', () => {
  it('renders progress status, subtitle and active item state', () => {
    const root = document.createElement('div');

    createApp(AgdsProgressIndicator, {
      items,
      activePath: '#documents/add',
    }).mount(root);

    expect(root.querySelector('.se-progress-indicator__subtitle')?.textContent).toBe('1 of 3 steps completed');
    expect(root.querySelectorAll('.se-progress-indicator__item--active')).toHaveLength(2);
    expect(root.querySelector('[aria-current="step"]')?.textContent).toContain('Supporting documents');
    expect(root.querySelector('.se-progress-indicator__sub-link')?.textContent).toContain('Add a document');
    expect(root.querySelector('.se-progress-indicator__item--done path')?.getAttribute('d')).toBe(
      'M12 23c6.075 0 11-4.925 11-11S18.075 1 12 1 1 5.925 1 12s4.925 11 11 11Zm5.707-13.293a1 1 0 0 0-1.414-1.414L10 14.586l-2.293-2.293a1 1 0 0 0-1.414 1.414l3 3a1 1 0 0 0 1.414 0l7-7Z',
    );
  });

  it('emits item clicks when an item is rendered as a button', async () => {
    const root = document.createElement('div');
    const clicked: AgdsProgressIndicatorItem[] = [];

    createApp(AgdsProgressIndicator, {
      items: [{ label: 'Applicant details', status: 'started' }],
      onItemClick: (item: AgdsProgressIndicatorItem) => clicked.push(item),
    }).mount(root);

    root.querySelector('button')?.dispatchEvent(new Event('click'));

    expect(clicked[0]?.label).toBe('Applicant details');
  });
});
