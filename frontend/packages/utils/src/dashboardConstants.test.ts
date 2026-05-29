import { describe, expect, it } from 'vitest';
import {
  DASHBOARD_ACTION_CARDS,
  DASHBOARD_NAVIGATION_GROUPS,
  DASHBOARD_POPULAR_LINKS,
  DASHBOARD_SERVICE_CARDS,
  DASHBOARD_SUPPORT_LINKS,
  type DashboardNavigationItem,
} from './dashboardConstants';

function collectNavigationLinks(items: DashboardNavigationItem[]): string[] {
  return items.flatMap((item) => [
    ...(item.href ? [item.href] : []),
    ...(item.items ? collectNavigationLinks(item.items) : []),
  ]);
}

describe('dashboard constants', () => {
  it('keeps dashboard card ids unique and links route-shaped', () => {
    const cards = [...DASHBOARD_ACTION_CARDS, ...DASHBOARD_SERVICE_CARDS, ...DASHBOARD_POPULAR_LINKS];
    const ids = cards.map((card) => card.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(cards.every((card) => card.href.startsWith('/'))).toBe(true);
  });

  it('provides navigation and support links for the application landing page', () => {
    const navLinks = DASHBOARD_NAVIGATION_GROUPS.flatMap((group) => collectNavigationLinks(group.items));

    expect(DASHBOARD_NAVIGATION_GROUPS).toHaveLength(5);
    expect(navLinks).toEqual(
      expect.arrayContaining(['/', '/records', '/records/new', '/messages', '/sign-out']),
    );
    expect(navLinks.every((href) => href.startsWith('/'))).toBe(true);
    expect(DASHBOARD_SUPPORT_LINKS.length).toBeGreaterThanOrEqual(2);
    expect(DASHBOARD_SUPPORT_LINKS.every((link) => link.href.startsWith('/'))).toBe(true);
    expect(DASHBOARD_POPULAR_LINKS.length).toBeGreaterThanOrEqual(2);
    expect(DASHBOARD_POPULAR_LINKS.every((link) => link.description.length > 0)).toBe(true);
  });

  it('models the contextual app sidebar groups', () => {
    expect(DASHBOARD_NAVIGATION_GROUPS[0]?.items[0]?.label).toBe('Back to account dashboard');
    expect(DASHBOARD_NAVIGATION_GROUPS[0]?.items[0]?.icon).toBe('back');
    expect(DASHBOARD_NAVIGATION_GROUPS[1]?.items[0]).toMatchObject({
      label: 'Citizen Service Record',
      secondaryLabel: 'Profile ID: CSR-1024',
    });

    const serviceRecordsItem = DASHBOARD_NAVIGATION_GROUPS[2]?.items.find(
      (item) => item.label === 'Service records',
    );
    expect(serviceRecordsItem?.icon).toBe('records');
    expect(serviceRecordsItem?.items?.map((item) => item.label)).toEqual([
      'Submitted records',
      'Create service record',
    ]);

    const messagesItem = DASHBOARD_NAVIGATION_GROUPS[3]?.items.find((item) => item.label === 'Messages');
    expect(messagesItem).toMatchObject({
      endLabel: '3',
      endAriaLabel: '3 unread messages',
      endTone: 'badge',
      icon: 'messages',
    });
    expect(DASHBOARD_NAVIGATION_GROUPS[4]?.items[0]).toMatchObject({
      label: 'Sign out',
      icon: 'sign-out',
    });
  });
});
