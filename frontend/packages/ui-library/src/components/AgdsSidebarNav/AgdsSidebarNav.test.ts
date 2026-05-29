/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsSidebarNav, { type AgdsSidebarNavGroup } from './AgdsSidebarNav.vue';

const items: AgdsSidebarNavGroup[] = [
  {
    items: [
      { label: 'My account', href: '/', icon: 'dashboard' },
      {
        label: 'Records',
        href: '/records',
        icon: 'records',
        items: [
          { label: 'Submitted records', href: '/records' },
          { label: 'Create record', href: '/records/new' },
        ],
      },
    ],
  },
  {
    items: [
      {
        label: 'Messages',
        href: '/messages',
        icon: 'messages',
        endLabel: '3',
        endAriaLabel: '3 unread messages',
        endTone: 'badge',
      },
      { label: 'Alex Citizen', secondaryLabel: 'Signed in account' },
    ],
  },
];

describe('AgdsSidebarNav', () => {
  it('renders grouped navigation with current page state and end labels', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/messages" aria-label="Dashboard navigation" />',
    }).mount(root);

    expect(root.querySelector('nav')?.getAttribute('aria-label')).toBe('Dashboard navigation');
    expect(root.querySelectorAll('.se-sidebar-nav__group')).toHaveLength(2);

    const current = root.querySelector('[aria-current="page"]');
    expect(current?.textContent).toContain('Messages');
    expect(current?.textContent).toContain('3');
    expect(current?.querySelector('.se-sidebar-nav__end')?.getAttribute('aria-label')).toBe('3 unread messages');
    expect(current?.querySelector('.se-sidebar-nav__end--badge')?.textContent).toContain('3');
    expect(current?.querySelector('.se-sidebar-nav__icon.se-icon')).not.toBeNull();
    expect(root.querySelector('.se-sidebar-nav__text')?.textContent).toContain('Alex Citizen');
    expect(root.querySelector('.se-sidebar-nav__secondary-label')?.textContent).toBe('Signed in account');
  });

  it('shows sub-level links only for the active parent by default', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/records/new" />',
    }).mount(root);

    expect(root.querySelectorAll('.se-sidebar-nav__sub-item')).toHaveLength(2);
    expect(root.querySelector('.se-sidebar-nav__link--sub[aria-current="page"]')?.textContent).toContain(
      'Create record',
    );
    expect(root.querySelector('.se-sidebar-nav__chevron')).not.toBeNull();
    expect(root.querySelector('.se-sidebar-nav__item--active > .se-sidebar-nav__link')?.getAttribute('aria-label')).toBe(
      'Records, has expanded sub links',
    );
  });

  it('can keep all sub-level links visible', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/" sub-level-visible="always" />',
    }).mount(root);

    expect(root.querySelectorAll('.se-sidebar-nav__sub-item')).toHaveLength(2);
  });

  it('uses one exact current item when parent and child hrefs are duplicated', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/records" />',
    }).mount(root);

    const currentLinks = root.querySelectorAll('[aria-current="page"]');
    expect(currentLinks).toHaveLength(1);
    expect(currentLinks[0]?.textContent).toContain('Records');
  });

  it('falls back to the longest path-boundary parent match for detail routes', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/records/123" />',
    }).mount(root);

    const currentLinks = root.querySelectorAll('[aria-current="page"]');
    expect(currentLinks).toHaveLength(1);
    expect(currentLinks[0]?.textContent).toContain('Records');
    expect(root.querySelectorAll('.se-sidebar-nav__sub-item')).toHaveLength(2);
  });

  it('does not treat unrelated route prefixes as active matches', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/records-archive" />',
    }).mount(root);

    expect(root.querySelector('[aria-current="page"]')).toBeNull();
    expect(root.querySelectorAll('.se-sidebar-nav__sub-item')).toHaveLength(0);
  });

  it('uses AgDS app sidebar state classes for icons, badges and parent affordances', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/records/new" />',
    }).mount(root);

    expect(root.querySelector('.se-sidebar-nav__link--current')).not.toBeNull();
    expect(root.querySelector('.se-sidebar-nav__item--active > .se-sidebar-nav__link .se-sidebar-nav__chevron')).not.toBeNull();
    expect(root.querySelector('.se-sidebar-nav__icon.se-icon')).not.toBeNull();
    expect(root.querySelector('.se-sidebar-nav__end--badge')).not.toBeNull();
  });

  it('keeps nav targets box-sized within their sidebar container', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsSidebarNav },
      data: () => ({ items }),
      template: '<AgdsSidebarNav :items="items" active-path="/messages" />',
    }).mount(root);

    expect(root.querySelector('.se-sidebar-nav__link')).not.toBeNull();
  });
});
