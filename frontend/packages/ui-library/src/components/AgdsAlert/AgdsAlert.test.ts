import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsAlert from './AgdsAlert.vue';

describe('AgdsAlert', () => {
  it('uses alert semantics for error tone', () => {
    const root = document.createElement('div');
    createApp(AgdsAlert, { tone: 'error', title: 'Validation issue' }).mount(root);

    const alert = root.querySelector('.se-alert');
    expect(alert?.getAttribute('role')).toBe('alert');
    expect(alert?.textContent).toContain('Validation issue');
  });
});
