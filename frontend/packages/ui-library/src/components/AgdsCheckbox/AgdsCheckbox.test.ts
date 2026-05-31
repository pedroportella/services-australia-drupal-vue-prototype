/* eslint-disable vue/one-component-per-file */
import { createApp, nextTick } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsCheckbox from './AgdsCheckbox.vue';

describe('AgdsCheckbox', () => {
  it('renders a labelled checkbox and emits checked updates', async () => {
    const root = document.createElement('div');
    const app = createApp({
      components: { AgdsCheckbox },
      data: () => ({ checked: false }),
      template: '<AgdsCheckbox id="records-checkbox" v-model="checked">Select record</AgdsCheckbox>',
    });
    const instance = app.mount(root) as unknown as { checked: boolean };
    const input = root.querySelector('input');

    expect(input?.getAttribute('id')).toBe('records-checkbox');
    expect(root.querySelector('label')?.textContent).toContain('Select record');

    input!.checked = true;
    input!.dispatchEvent(new Event('change'));
    await nextTick();

    expect(instance.checked).toBe(true);
  });

  it('supports indeterminate state for select-all controls', async () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsCheckbox },
      template: '<AgdsCheckbox indeterminate aria-label="Select all rows">Select all rows</AgdsCheckbox>',
    }).mount(root);

    const input = root.querySelector('input') as HTMLInputElement;

    await nextTick();

    expect(input.indeterminate).toBe(true);
    expect(input.getAttribute('aria-checked')).toBe('mixed');
  });
});
