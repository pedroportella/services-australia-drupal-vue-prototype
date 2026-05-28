import { describe, expect, it } from 'vitest';
import {
  DASHBOARD_ACTION_CARDS,
  DASHBOARD_NAVIGATION_ITEMS,
  DASHBOARD_SERVICE_CARDS,
  DASHBOARD_SUPPORT_LINKS,
} from './dashboardConstants';

describe('dashboard constants', () => {
  it('keeps dashboard card ids unique and links route-shaped', () => {
    const cards = [...DASHBOARD_ACTION_CARDS, ...DASHBOARD_SERVICE_CARDS];
    const ids = cards.map((card) => card.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(cards.every((card) => card.href.startsWith('/'))).toBe(true);
  });

  it('provides navigation and support links for the application landing page', () => {
    expect(DASHBOARD_NAVIGATION_ITEMS.map((item) => item.href)).toEqual(['/', '/records', '/records/new']);
    expect(DASHBOARD_SUPPORT_LINKS.length).toBeGreaterThanOrEqual(2);
    expect(DASHBOARD_SUPPORT_LINKS.every((link) => link.href.startsWith('/'))).toBe(true);
  });
});
