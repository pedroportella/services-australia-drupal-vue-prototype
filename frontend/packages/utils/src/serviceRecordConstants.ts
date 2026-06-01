export const SERVICE_RECORD_STATUS_FILTER_ALL = 'ALL';

export const SERVICE_RECORD_STATUS_LABELS = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  COMPLETED: 'Completed',
};

export const SERVICE_RECORD_STATUS_TONES = {
  DRAFT: 'neutral',
  SUBMITTED: 'info',
  UNDER_REVIEW: 'warning',
  COMPLETED: 'success',
} as const;

export type ServiceRecordStatusTone = (typeof SERVICE_RECORD_STATUS_TONES)[keyof typeof SERVICE_RECORD_STATUS_TONES];

export const SERVICE_RECORD_STATUS_OPTIONS = [
  { value: SERVICE_RECORD_STATUS_FILTER_ALL, label: 'All statuses' },
  { value: 'SUBMITTED', label: SERVICE_RECORD_STATUS_LABELS.SUBMITTED },
  { value: 'UNDER_REVIEW', label: SERVICE_RECORD_STATUS_LABELS.UNDER_REVIEW },
  { value: 'COMPLETED', label: SERVICE_RECORD_STATUS_LABELS.COMPLETED },
];

export const SERVICE_RECORD_WIZARD_STEP_LABELS = [
  'Applicant details',
  'Contact details',
  'Related parties',
  'Supporting documents',
  'Review and submit',
];

export const SERVICE_RECORD_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const SERVICE_RECORD_PHONE_PATTERN = /^[0-9 +().-]{8,20}$/;

export const SUPPORTING_DOCUMENT_CATEGORY_OPTIONS = [
  { value: '', label: 'Select a category' },
  { value: 'identity', label: 'Identity document' },
  { value: 'income', label: 'Income or employment evidence' },
  { value: 'relationship', label: 'Relationship or dependant evidence' },
  { value: 'residence', label: 'Residence or address evidence' },
  { value: 'other', label: 'Other supporting document' },
];

export const SUPPORTING_DOCUMENT_ACCEPT_ATTRIBUTE = '.pdf,.png,.jpg,.jpeg,.doc,.docx';
export const SUPPORTING_DOCUMENT_ACCEPTED_TYPES_LABEL = 'PDF, PNG, JPG, DOC and DOCX';
export const SUPPORTING_DOCUMENT_MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
export const SUPPORTING_DOCUMENT_MAX_FILE_SIZE_LABEL = '10 MB';
export const SUPPORTING_DOCUMENT_MAX_FILES = 5;
export const SUPPORTING_DOCUMENT_HINT = `Accepted file types: ${SUPPORTING_DOCUMENT_ACCEPTED_TYPES_LABEL}. Maximum size: ${SUPPORTING_DOCUMENT_MAX_FILE_SIZE_LABEL}.`;

export const SUPPORTING_DOCUMENT_ACCEPTED_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export function formatFileSize(size?: number) {
  if (!size) {
    return 'Size not available';
  }

  if (size < 1024 * 1024) {
    return `${Math.ceil(size / 1024)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function formatServiceRecordStatus(status: string) {
  return SERVICE_RECORD_STATUS_LABELS[status as keyof typeof SERVICE_RECORD_STATUS_LABELS] ?? status;
}

export function getServiceRecordStatusTone(status: string): ServiceRecordStatusTone {
  return SERVICE_RECORD_STATUS_TONES[status as keyof typeof SERVICE_RECORD_STATUS_TONES] ?? 'neutral';
}

const SERVICE_RECORD_DATE_FORMATTER = new Intl.DateTimeFormat('en-AU', {
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
  year: 'numeric',
});

export function formatServiceRecordDate(value?: string) {
  if (!value) {
    return 'Not available';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Not available';
  }

  return SERVICE_RECORD_DATE_FORMATTER.format(date);
}
