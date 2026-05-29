/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsStack from './AgdsStack.vue';

describe('AgdsStack', () => {
  it('renders children with the selected gap token', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsStack },
      template: '<AgdsStack gap="xl"><p>One</p><p>Two</p></AgdsStack>',
    }).mount(root);

    expect(root.querySelector('.se-stack--xl')?.children).toHaveLength(2);
  });

  it('supports semantic section labelling', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsStack },
      template: '<AgdsStack as="section" labelledby="popular-heading">Links</AgdsStack>',
    }).mount(root);

    const section = root.querySelector('section');

    expect(section?.classList.contains('se-stack')).toBe(true);
    expect(section?.getAttribute('aria-labelledby')).toBe('popular-heading');
  });
});
