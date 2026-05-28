export const SERVICE_RECORD_STATUS_FILTER_ALL = 'ALL';

export const SERVICE_RECORD_STATUS_OPTIONS = [
  { value: SERVICE_RECORD_STATUS_FILTER_ALL, label: 'All statuses' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under review' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const SERVICE_RECORD_WIZARD_STEP_LABELS = [
  'Applicant details',
  'Contact details',
  'Related parties',
  'Supporting documents',
  'Review and submit',
];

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
