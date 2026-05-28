/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AppLayout from './AppLayout.vue';

describe('AppLayout', () => {
  it('renders fallback header, account, sidebar, content and footer slots', () => {
    const root = document.createElement('div');

    createApp({
      components: { AppLayout },
      template: `
        <AppLayout
          heading="Citizen Service Record"
          subline="Service portal"
          main-id="dashboard-content"
          sidebar-label="Dashboard navigation"
          skip-link-label="Skip to dashboard"
        >
          <template #account><span>Alex Citizen</span></template>
          <template #sidebar><nav aria-label="Records"><a href="/records">Records</a></nav></template>
          <h1>My account</h1>
          <template #footer><a href="/help">Help</a></template>
        </AppLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-app-layout__heading')?.textContent).toBe('Citizen Service Record');
    expect(root.querySelector('.se-app-layout__subline')?.textContent).toBe('Service portal');
    expect(root.querySelector('.se-app-layout__account')?.textContent).toContain('Alex Citizen');
    expect(root.querySelector('.se-app-layout__sidebar')?.textContent).toContain('Records');
    expect(root.querySelector('main h1')?.textContent).toBe('My account');
    expect(root.querySelector('.se-app-layout__footer')?.textContent).toContain('Help');
    expect(root.querySelector('.se-app-layout__skip-link')?.getAttribute('href')).toBe('#dashboard-content');
    expect(root.querySelector('.se-app-layout__skip-link')?.textContent).toBe('Skip to dashboard');
    expect(root.querySelector('.se-app-layout__sidebar')?.getAttribute('aria-label')).toBe('Dashboard navigation');
    expect(root.querySelector('main')?.id).toBe('dashboard-content');
  });

  it('lets callers replace the brand area without rendering fallback heading text', () => {
    const root = document.createElement('div');

    createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Fallback app name" subline="Fallback subline">
          <template #brand><a href="/">Custom brand</a></template>
          <h1>Dashboard</h1>
        </AppLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-app-layout__brand')?.textContent).toContain('Custom brand');
    expect(root.querySelector('.se-app-layout__heading')).toBeNull();
    expect(root.querySelector('.se-app-layout__subline')).toBeNull();
  });

  it('does not render optional account, sidebar or footer regions when slots are absent', () => {
    const root = document.createElement('div');

    createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record">
          <h1>Dashboard</h1>
        </AppLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-app-layout__account')).toBeNull();
    expect(root.querySelector('.se-app-layout__sidebar')).toBeNull();
    expect(root.querySelector('.se-app-layout__footer')).toBeNull();
    expect(root.querySelector('main h1')?.textContent).toBe('Dashboard');
  });

  it('hides sidebar navigation in focus mode', () => {
    const root = document.createElement('div');

    createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record" focus-mode>
          <template #sidebar><nav>Records</nav></template>
          <h1>Create service record</h1>
        </AppLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-app-layout')?.classList.contains('se-app-layout--focus-mode')).toBe(true);
    expect(root.querySelector('.se-app-layout__sidebar')).toBeNull();
    expect(root.querySelector('main h1')?.textContent).toBe('Create service record');
  });
});
