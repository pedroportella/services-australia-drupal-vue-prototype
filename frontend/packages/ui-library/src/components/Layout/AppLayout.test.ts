/* eslint-disable vue/one-component-per-file */
import { createApp, nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';
import AppLayout from './AppLayout.vue';

describe('AppLayout', () => {
  afterEach(() => {
    document.body.className = '';
    document.body.innerHTML = '';
  });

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
          <template #account><span>Marta Garcia</span></template>
          <template #sidebar><nav aria-label="Records"><a href="/records">Records</a></nav></template>
          <h1>My account</h1>
          <template #footer><a href="/help">Help</a></template>
        </AppLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-header__heading')?.textContent?.trim()).toBe('Citizen Service Record');
    expect(root.querySelector('.se-app-layout__header .se-header')).not.toBeNull();
    expect(root.querySelector('.se-header__subline')?.textContent).toBe('Service portal');
    expect(root.querySelector('.se-header__account')?.textContent).toContain('Marta Garcia');
    expect(root.querySelector('.se-app-layout__sidebar')?.textContent).toContain('Records');
    expect(root.querySelector('main h1')?.textContent).toBe('My account');
    expect(root.querySelector('.se-app-layout__footer')?.textContent).toContain('Help');
    expect(root.querySelector('.se-app-layout__content > main')?.id).toBe('dashboard-content');
    expect(root.querySelector('.se-app-layout__content > .se-app-layout__footer')?.textContent).toContain('Help');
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

    expect(root.querySelector('.se-header__inner')?.textContent).toContain('Custom brand');
    expect(root.querySelector('.se-header__heading')).toBeNull();
    expect(root.querySelector('.se-header__subline')).toBeNull();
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
    expect(root.querySelector('.se-app-layout__menu-button')).toBeNull();
    expect(root.querySelector('.se-app-layout__drawer')).toBeNull();
    expect(root.querySelector('main h1')?.textContent).toBe('Create service record');
  });

  it('opens and closes the mobile sidebar drawer from the header menu button', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    const app = createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record">
          <template #sidebar><nav><button type="button">Records</button></nav></template>
          <h1>Dashboard</h1>
        </AppLayout>
      `,
    });

    app.mount(root);

    const menuButton = root.querySelector<HTMLButtonElement>('.se-app-layout__menu-button');
    expect(menuButton?.getAttribute('aria-expanded')).toBe('false');
    expect(menuButton?.getAttribute('aria-haspopup')).toBe('dialog');
    expect(root.querySelector('.se-app-layout__mobile-nav')).not.toBeNull();
    expect(root.querySelector('.se-app-layout__drawer')).toBeNull();

    menuButton?.click();
    await nextTick();
    await nextTick();

    expect(menuButton?.getAttribute('aria-expanded')).toBe('true');
    expect(root.querySelector('.se-app-layout__drawer')).not.toBeNull();
    expect(root.querySelector('.se-app-layout__drawer-panel')?.getAttribute('aria-label')).toBe(
      'Application navigation',
    );
    expect(document.body.classList.contains('se-app-layout-mobile-nav-open')).toBe(true);
    expect(document.activeElement).toBe(root.querySelector('.se-app-layout__drawer-close'));

    root.querySelector<HTMLButtonElement>('.se-app-layout__drawer-close')?.click();
    await nextTick();

    expect(menuButton?.getAttribute('aria-expanded')).toBe('false');
    expect(root.querySelector('.se-app-layout__drawer')).toBeNull();
    expect(document.body.classList.contains('se-app-layout-mobile-nav-open')).toBe(false);
    expect(document.activeElement).toBe(menuButton);

    app.unmount();
  });

  it('closes the mobile sidebar drawer on Escape and sidebar link activation', async () => {
    const root = document.createElement('div');
    const app = createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record">
          <template #sidebar><nav><button type="button">Records</button></nav></template>
          <h1>Dashboard</h1>
        </AppLayout>
      `,
    });

    app.mount(root);

    const menuButton = root.querySelector<HTMLButtonElement>('.se-app-layout__menu-button');
    menuButton?.click();
    await nextTick();
    await nextTick();

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await nextTick();

    expect(root.querySelector('.se-app-layout__drawer')).toBeNull();

    menuButton?.click();
    await nextTick();
    await nextTick();
    const navButton = Array.from(root.querySelectorAll<HTMLButtonElement>('.se-app-layout__drawer-panel button')).find(
      (button) => button.textContent === 'Records',
    );
    navButton?.click();
    await nextTick();

    expect(root.querySelector('.se-app-layout__drawer')).toBeNull();

    app.unmount();
  });

  it('keeps keyboard focus inside the mobile sidebar drawer while open', async () => {
    const root = document.createElement('div');
    document.body.append(root);
    const app = createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record">
          <template #sidebar>
            <nav>
              <a href="/records">Records</a>
              <button type="button">Sign out</button>
            </nav>
          </template>
          <h1>Dashboard</h1>
        </AppLayout>
      `,
    });

    app.mount(root);

    const menuButton = root.querySelector<HTMLButtonElement>('.se-app-layout__menu-button');
    menuButton?.click();
    await nextTick();
    await nextTick();

    const closeButton = root.querySelector<HTMLButtonElement>('.se-app-layout__drawer-close');
    const signOutButton = Array.from(root.querySelectorAll<HTMLButtonElement>('.se-app-layout__drawer-panel button')).find(
      (button) => button.textContent === 'Sign out',
    );

    closeButton?.focus();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true }));
    await nextTick();

    expect(document.activeElement).toBe(signOutButton);

    signOutButton?.focus();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    await nextTick();

    expect(document.activeElement).toBe(closeButton);

    app.unmount();
  });
});
