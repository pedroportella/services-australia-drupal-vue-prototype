import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsField from './AgdsField.vue';

describe('AgdsField', () => {
  it('connects label and hint to the supplied id', () => {
    const root = document.createElement('div');
    createApp(AgdsField, { id: 'first-name', label: 'First name', hint: 'Use legal name.' }).mount(root);

    expect(root.querySelector('label')?.getAttribute('for')).toBe('first-name');
    expect(root.querySelector('#first-name-hint')?.textContent).toBe('Use legal name.');
  });
});
