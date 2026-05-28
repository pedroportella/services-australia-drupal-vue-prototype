export type DashboardActionCard = {
  id: string;
  title: string;
  description: string;
  href: string;
  badgeLabel?: string;
  badgeValue?: string;
};

export type DashboardServiceCard = {
  id: string;
  title: string;
  description: string;
  href: string;
  meta?: string;
};

export type DashboardSupportLink = {
  id: string;
  label: string;
  href: string;
};

export const DASHBOARD_ACCOUNT = {
  contextLabel: 'My account',
  firstName: 'Alex',
  displayName: 'Alex Citizen',
  initials: 'AC',
};

export const DASHBOARD_ACTION_CARDS: DashboardActionCard[] = [
  {
    id: 'messages',
    title: 'Messages',
    description: 'View updates and requests about your service records.',
    href: '/records',
    badgeValue: '3',
    badgeLabel: '3 unread messages',
  },
  {
    id: 'profile',
    title: 'Profile',
    description: 'Manage your contact details and preferences.',
    href: '/records',
  },
];

export const DASHBOARD_SERVICE_CARDS: DashboardServiceCard[] = [
  {
    id: 'create-record',
    title: 'Create service record',
    description: 'Start a new citizen service record and upload supporting documents.',
    href: '/records/new',
    meta: 'Start a new request',
  },
  {
    id: 'submitted-records',
    title: 'Submitted records',
    description: 'Review records submitted through this prototype.',
    href: '/records',
    meta: 'Track existing requests',
  },
];

export const DASHBOARD_SUPPORT_LINKS: DashboardSupportLink[] = [
  {
    id: 'records-help',
    label: 'Get help with service records',
    href: '/records',
  },
  {
    id: 'upload-help',
    label: 'Learn about supporting documents',
    href: '/records/new',
  },
];

export const DASHBOARD_NAVIGATION_ITEMS = [
  { label: 'My account', href: '/' },
  { label: 'Records', href: '/records' },
  { label: 'Create record', href: '/records/new' },
];

export const DASHBOARD_FOOTER_LINKS = [
  { label: 'Accessibility', href: '/records' },
  { label: 'Disclaimer', href: '/records' },
  { label: 'Privacy', href: '/records' },
];
