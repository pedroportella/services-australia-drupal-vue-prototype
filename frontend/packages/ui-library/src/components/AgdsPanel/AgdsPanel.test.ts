import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsPanel from './AgdsPanel.vue';

describe('AgdsPanel', () => {
  it('renders a titled content panel', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsPanel },
      template: '<AgdsPanel title="Applicant"><p>Panel content</p></AgdsPanel>',
    }).mount(root);

    expect(root.querySelector('.se-panel')?.getAttribute('data-card')).toBe('root');
    expect(root.querySelector('.se-panel__inner')?.getAttribute('data-card')).toBe('inner');
    expect(root.querySelector('.se-panel__title')?.textContent).toBe('Applicant');
    expect(root.querySelector('p')?.textContent).toBe('Panel content');
  });
});
