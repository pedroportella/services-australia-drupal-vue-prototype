/* eslint-disable vue/one-component-per-file */
import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import {
  SERVICES_AUSTRALIA_ASSET_PROVENANCE,
  ServicesAustraliaLogo,
  ServicesAustraliaSymbol,
  ServicesAustraliaWordmark,
} from './index';

describe('Services Australia brand assets', () => {
  it('exports provenance for production-derived assets', () => {
    expect(SERVICES_AUSTRALIA_ASSET_PROVENANCE.sourceUrl).toBe('https://www.servicesaustralia.gov.au/');
    expect(SERVICES_AUSTRALIA_ASSET_PROVENANCE.sourceElement).toBe('#lit-header-logo');
  });

  it('renders the production symbol with accessible labelling when non-decorative', () => {
    const root = document.createElement('div');

    createApp({
      components: { ServicesAustraliaSymbol },
      template: '<ServicesAustraliaSymbol :decorative="false" label="Services Australia symbol" />',
    }).mount(root);

    const svg = root.querySelector('svg');

    expect(svg?.getAttribute('viewBox')).toBe('0 0 50 56');
    expect(svg?.getAttribute('aria-label')).toBe('Services Australia symbol');
    expect(svg?.getAttribute('aria-hidden')).toBeNull();
  });

  it('renders the wordmark as decorative path data by default', () => {
    const root = document.createElement('div');

    createApp({
      components: { ServicesAustraliaWordmark },
      template: '<ServicesAustraliaWordmark />',
    }).mount(root);

    const svg = root.querySelector('svg');

    expect(svg?.getAttribute('viewBox')).toBe('0 -15 230 130');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('path, polygon').length).toBeGreaterThan(10);
  });

  it('combines the symbol and wordmark into one labelled logo asset', () => {
    const root = document.createElement('div');

    createApp({
      components: { ServicesAustraliaLogo },
      template: '<ServicesAustraliaLogo label="Services Australia home" />',
    }).mount(root);

    const logo = root.querySelector('.se-services-australia-logo');

    expect(logo?.getAttribute('role')).toBe('img');
    expect(logo?.getAttribute('aria-label')).toBe('Services Australia home');
    expect(root.querySelector('.se-services-australia-logo__symbol')).not.toBeNull();
    expect(root.querySelector('.se-services-australia-logo__wordmark')).not.toBeNull();
  });
});

