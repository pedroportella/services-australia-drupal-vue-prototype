import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsStatusBadge from './AgdsStatusBadge.vue';

describe('AgdsStatusBadge', () => {
  it('renders status content with tone class', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsStatusBadge },
      template: '<AgdsStatusBadge tone="success">Completed</AgdsStatusBadge>',
    }).mount(root);

    expect(root.querySelector('.se-status-badge--success')?.textContent).toBe('Completed');
    expect(root.querySelector('.se-status-badge--regular')).not.toBeNull();
  });

  it('supports subtle appearance for compact table statuses', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsStatusBadge },
      template: '<AgdsStatusBadge appearance="subtle" tone="warning">Under review</AgdsStatusBadge>',
    }).mount(root);

    expect(root.querySelector('.se-status-badge--warning')?.textContent).toBe('Under review');
    expect(root.querySelector('.se-status-badge--subtle')).not.toBeNull();
  });
});
