/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsActionCard from './AgdsActionCard.vue';

describe('AgdsActionCard', () => {
  it('renders a clickable AgDS-style card with stretched primary link', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsActionCard },
      template: `
        <AgdsActionCard
          href="/records"
          title="Service records"
          description="View submitted records"
          heading-level="h2"
        />
      `,
    }).mount(root);

    expect(root.querySelector('.se-action-card')?.getAttribute('data-card')).toBe('root');
    expect(root.querySelector('.se-action-card__inner')?.getAttribute('data-card')).toBe('inner');
    expect(root.querySelector('h2 .se-action-card__link')?.getAttribute('href')).toBe('/records');
    expect(root.querySelector('h2 .se-action-card__link')?.textContent).toBe('Service records');
    expect(root.querySelector('.se-action-card__description')?.textContent).toBe('View submitted records');
  });

  it('supports icon, badge and extra content slots', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsActionCard },
      template: `
        <AgdsActionCard href="/messages" title="Messages">
          <template #icon><span>Icon</span></template>
          <template #badge><span aria-label="3 unread messages">3</span></template>
          <p>View all messages</p>
        </AgdsActionCard>
      `,
    }).mount(root);

    expect(root.querySelector('.se-action-card__icon')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('.se-action-card__icon')?.textContent).toContain('Icon');
    expect(root.querySelector('.se-action-card__badge')?.textContent).toContain('3');
    expect(root.querySelector('.se-action-card__content')?.textContent).toContain('View all messages');
  });
});
