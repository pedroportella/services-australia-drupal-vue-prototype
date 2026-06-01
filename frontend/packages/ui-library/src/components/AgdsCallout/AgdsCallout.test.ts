import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsCallout from './AgdsCallout.vue';

describe('AgdsCallout', () => {
  it('renders a labelled neutral callout with heading content', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsCallout },
      template: '<AgdsCallout title="Need help?" heading-level="h3"><p>Callout content.</p></AgdsCallout>',
    }).mount(root);

    const callout = root.querySelector('.se-callout');
    const heading = root.querySelector('h3');

    expect(callout?.classList.contains('se-callout--neutral')).toBe(true);
    expect(callout?.classList.contains('se-callout--regular')).toBe(true);
    expect(callout?.getAttribute('aria-labelledby')).toBe(heading?.id);
    expect(heading?.textContent).toBe('Need help?');
    expect(root.querySelector('p')?.textContent).toBe('Callout content.');
  });

  it('supports information tone and compact variant', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsCallout },
      template: '<AgdsCallout title="Information" tone="info" variant="compact"><p>Important context.</p></AgdsCallout>',
    }).mount(root);

    expect(root.querySelector('.se-callout--info')).not.toBeNull();
    expect(root.querySelector('.se-callout--compact')).not.toBeNull();
    expect(root.querySelector('.se-callout__icon')?.getAttribute('aria-hidden')).toBe('true');
  });
});
