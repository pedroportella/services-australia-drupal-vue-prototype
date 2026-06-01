export const AGDS_ICON_PATHS = {
  account: ['M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm-7 8a7 7 0 0 1 14 0'],
  'arrow-down': ['M12 3v17', 'M17 16l-5 5-5-5'],
  'arrow-left': ['M19 12H5', 'm11 18-6-6 6-6'],
  'arrow-right': ['M5 12h14', 'm13 6 6 6-6 6'],
  'arrow-up': ['M12 21V4', 'M7 8l5-5 5 5'],
  'arrow-up-down': ['m17 16-4.646 4.646a.5.5 0 0 1-.708 0L7 16', 'm7 7.793 4.646-4.646a.5.5 0 0 1 .708 0L17 7.793'],
  back: ['M11 6 5 12l6 6', 'M6 12h13'],
  'chevron-down': ['m6 9 6 6 6-6'],
  'chevron-left': ['m15 18-6-6 6-6'],
  'chevron-right': ['m9 6 6 6-6 6'],
  dashboard: ['M4 4h6v16H4Z', 'M14 4h6v7h-6Z', 'M14 15h6v5h-6Z'],
  help: ['M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.8.4-1 .9-1 1.7', 'M12 17h.01'],
  messages: ['M4 6h16v11H7l-3 3Z'],
  records: ['M7 3h7l4 4v14H7Z', 'M14 3v5h5', 'M10 13h6', 'M10 17h4'],
  search: ['m21 21-4.35-4.35', 'M10.5 18a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z'],
  settings: [
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    'M12 3v3',
    'M12 18v3',
    'M4.2 4.2l2.1 2.1',
    'M17.7 17.7l2.1 2.1',
    'M3 12h3',
    'M18 12h3',
    'M4.2 19.8l2.1-2.1',
    'M17.7 6.3l2.1-2.1',
  ],
  'sign-out': ['M10 5H5v14h5', 'M14 8l4 4-4 4', 'M8 12h10'],
} as const;

export type AgdsIconName = keyof typeof AGDS_ICON_PATHS;

export { default as AgdsIcon } from './AgdsIcon.vue';
export { SERVICES_AUSTRALIA_ASSET_PROVENANCE } from './servicesAustraliaAssets';
export { default as ServicesAustraliaLogo } from './ServicesAustraliaLogo.vue';
export { default as ServicesAustraliaSymbol } from './ServicesAustraliaSymbol.vue';
export { default as ServicesAustraliaWordmark } from './ServicesAustraliaWordmark.vue';
