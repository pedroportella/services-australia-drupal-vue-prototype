import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsDocumentList from './AgdsDocumentList.vue';

describe('AgdsDocumentList', () => {
  it('renders document items through the default slot', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsDocumentList },
      template: '<AgdsDocumentList><li>identity.pdf</li></AgdsDocumentList>',
    }).mount(root);

    expect(root.querySelector('.se-document-list li')?.textContent).toBe('identity.pdf');
  });
});
