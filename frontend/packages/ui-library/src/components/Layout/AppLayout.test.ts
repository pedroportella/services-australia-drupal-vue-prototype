/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AppLayout from './AppLayout.vue';

describe('AppLayout', () => {
  it('renders app header, account, sidebar, content and footer slots', () => {
    const root = document.createElement('div');

    createApp({
      components: { AppLayout },
      template: `
        <AppLayout heading="Citizen Service Record" subline="Service portal">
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
