import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsButton from './AgdsButton.vue';

describe('AgdsButton', () => {
  it('renders as a link when href is provided', () => {
    const root = document.createElement('div');
    createApp(AgdsButton, { href: '/records/new' }).mount(root);

    const link = root.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/records/new');
    expect(link?.classList.contains('se-button')).toBe(true);
  });
});
