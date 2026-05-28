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
  });
});
