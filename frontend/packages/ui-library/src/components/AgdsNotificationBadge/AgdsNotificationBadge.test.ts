import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsNotificationBadge from './AgdsNotificationBadge.vue';

describe('AgdsNotificationBadge', () => {
  it('renders a compact count badge', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsNotificationBadge },
      template: '<AgdsNotificationBadge value="8" tone="neutral" />',
    }).mount(root);

    const badge = root.querySelector('.se-notification-badge');

    expect(badge?.textContent).toBe('8');
    expect(badge?.classList.contains('se-notification-badge--neutral')).toBe(true);
  });
});
