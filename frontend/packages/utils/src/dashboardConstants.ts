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

export type DashboardPopularLink = {
  id: string;
  label: string;
  href: string;
  description: string;
};

export type DashboardNavigationItem = {
  label: string;
  secondaryLabel?: string;
  href?: string;
  endLabel?: string;
  endAriaLabel?: string;
  items?: DashboardNavigationItem[];
};

export type DashboardNavigationGroup = {
  items: DashboardNavigationItem[];
  disableGroupPadding?: boolean;
};

export const DASHBOARD_ACCOUNT = {
  contextLabel: 'My account',
  firstName: 'Alex',
  displayName: 'Alex Citizen',
  initials: 'AC',
  serviceProfileName: 'Citizen Service Record',
  serviceProfileId: 'CSR-1024',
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

export const DASHBOARD_POPULAR_LINKS: DashboardPopularLink[] = [
  {
    id: 'prepare-documents',
    label: 'Prepare supporting documents',
    href: '/records/new',
    description: 'Check what information to gather before starting a service record.',
  },
  {
    id: 'review-records',
    label: 'Review submitted service records',
    href: '/records',
    description: 'Find submitted requests, current statuses and record details.',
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

export const DASHBOARD_NAVIGATION_GROUPS: DashboardNavigationGroup[] = [
  {
    disableGroupPadding: true,
    items: [{ label: 'Back to account dashboard', href: '/' }],
  },
  {
    disableGroupPadding: true,
    items: [
      {
        label: DASHBOARD_ACCOUNT.serviceProfileName,
        secondaryLabel: `Profile ID: ${DASHBOARD_ACCOUNT.serviceProfileId}`,
      },
    ],
  },
  {
    items: [
      { label: 'Service dashboard', href: '/' },
      {
        label: 'Service records',
        href: '/records',
        items: [
          { label: 'Submitted records', href: '/records' },
          { label: 'Create service record', href: '/records/new' },
        ],
      },
    ],
  },
  {
    items: [
      {
        label: 'Messages',
        href: '/records',
        endLabel: '3',
        endAriaLabel: '3 unread messages',
      },
      { label: 'Account settings', href: '/' },
      { label: 'Help', href: '/records' },
    ],
  },
  {
    items: [{ label: 'Sign out', href: '/' }],
  },
];

export const DASHBOARD_FOOTER_LINKS = [
  { label: 'Accessibility', href: '/records' },
  { label: 'Disclaimer', href: '/records' },
  { label: 'Privacy', href: '/records' },
];
