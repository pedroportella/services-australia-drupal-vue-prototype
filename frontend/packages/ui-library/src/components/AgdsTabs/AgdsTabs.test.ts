/* eslint-disable vue/one-component-per-file */
import { createApp, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTabs from './AgdsTabs.vue';
import AgdsTabPanel from './AgdsTabPanel.vue';

describe('AgdsTabs', () => {
  it('renders tabs, count badges and matching panels', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsTabs, AgdsTabPanel },
      data: () => ({ activeTab: 'all' }),
      template: `
        <AgdsTabs id="records-tabs" v-model:active-tab="activeTab" :tabs="[
          { id: 'all', label: 'All records', count: 24 },
          { id: 'submitted', label: 'Submitted', count: 8 },
        ]">
          <AgdsTabPanel tabs-id="records-tabs" tab-id="all" :active-tab="activeTab">All panel</AgdsTabPanel>
          <AgdsTabPanel tabs-id="records-tabs" tab-id="submitted" :active-tab="activeTab">Submitted panel</AgdsTabPanel>
        </AgdsTabs>
      `,
    }).mount(root);

    expect(root.querySelector('[role="tablist"]')?.getAttribute('aria-orientation')).toBe('horizontal');
    expect(root.querySelectorAll('[role="tab"]')).toHaveLength(2);
    expect(root.querySelector('#records-tabs-all-tab')?.getAttribute('aria-label')).toBe('All records 24');
    expect(root.querySelector('#records-tabs-all-tab')?.getAttribute('aria-controls')).toBe('records-tabs-all-panel');
    expect(root.querySelector('#records-tabs-all-panel')?.getAttribute('role')).toBe('tabpanel');
    expect(root.querySelector('.se-tabs__tab-content')).not.toBeNull();
    expect(root.querySelector('.se-notification-badge')?.textContent).toBe('24');
    expect(root.querySelector('.se-notification-badge')?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelector('.se-notification-badge--action')).not.toBeNull();
  });

  it('updates the active tab on click and arrow key navigation', async () => {
    const root = document.createElement('div');
    const app = createApp({
      components: { AgdsTabs },
      data: () => ({ activeTab: 'all' }),
      template: `
        <AgdsTabs id="records-tabs" v-model:active-tab="activeTab" :tabs="[
          { id: 'all', label: 'All records' },
          { id: 'submitted', label: 'Submitted' },
          { id: 'completed', label: 'Completed' },
        ]" />
      `,
    });
    const instance = app.mount(root) as unknown as { activeTab: string };

    root.querySelector('#records-tabs-submitted-tab')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('submitted');

    root.querySelector('#records-tabs-submitted-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('completed');

    root.querySelector('#records-tabs-completed-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('submitted');

    root.querySelector('#records-tabs-submitted-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('completed');

    root.querySelector('#records-tabs-completed-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('all');
  });

  it('switches to vertical orientation and arrow key behaviour below the small breakpoint', async () => {
    const originalInnerWidth = window.innerWidth;
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });

    const root = document.createElement('div');
    const app = createApp({
      components: { AgdsTabs },
      data: () => ({ activeTab: 'all' }),
      template: `
        <AgdsTabs id="records-tabs" v-model:active-tab="activeTab" :tabs="[
          { id: 'all', label: 'All records' },
          { id: 'submitted', label: 'Submitted' },
          { id: 'completed', label: 'Completed' },
        ]" />
      `,
    });
    const instance = app.mount(root) as unknown as { activeTab: string };
    await nextTick();

    expect(root.querySelector('[role="tablist"]')?.getAttribute('aria-orientation')).toBe('vertical');

    root.querySelector('#records-tabs-all-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('submitted');

    root.querySelector('#records-tabs-submitted-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('submitted');

    root.querySelector('#records-tabs-submitted-tab')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
    await nextTick();
    expect(instance.activeTab).toBe('all');

    Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalInnerWidth });
    window.dispatchEvent(new Event('resize'));
    app.unmount();
  });
});
