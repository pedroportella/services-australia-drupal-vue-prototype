import type { ServiceRecordDraft } from './serviceRecordTypes';

export function emptyServiceRecordDraft(): ServiceRecordDraft {
  return {
    applicant: {
      firstName: '',
      lastName: '',
      dateOfBirth: '',
    },
    contact: {
      email: '',
      phone: '',
      residentialAddress: '',
    },
    relatedParties: [],
    supportingDocuments: [],
  };
}

export function normaliseServiceRecordDraft(value: Partial<ServiceRecordDraft>): ServiceRecordDraft {
  return {
    applicant: {
      firstName: value.applicant?.firstName ?? '',
      lastName: value.applicant?.lastName ?? '',
      dateOfBirth: value.applicant?.dateOfBirth ?? '',
    },
    contact: {
      email: value.contact?.email ?? '',
      phone: value.contact?.phone ?? '',
      residentialAddress: value.contact?.residentialAddress ?? '',
    },
    relatedParties: Array.isArray(value.relatedParties) ? value.relatedParties : [],
    supportingDocuments: Array.isArray(value.supportingDocuments) ? value.supportingDocuments : [],
  };
}
