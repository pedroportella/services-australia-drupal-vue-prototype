import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsFileInput from './AgdsFileInput.vue';

describe('AgdsFileInput', () => {
  it('renders accepted file types and helper text', () => {
    const root = document.createElement('div');
    createApp(AgdsFileInput, {
      id: 'document-file',
      label: 'Document file',
      accept: '.pdf',
      hint: 'Accepted file types: PDF.',
    }).mount(root);

    expect(root.querySelector('input')?.getAttribute('accept')).toBe('.pdf');
    expect(root.querySelector('#document-file-hint')?.textContent).toBe('Accepted file types: PDF.');
  });
});
