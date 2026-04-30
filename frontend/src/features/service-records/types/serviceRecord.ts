export interface ServiceRecordSummary {
  id: string;
  referenceNumber: string;
  applicantName: string;
  status: 'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'COMPLETED';
  submittedAt?: string;
}

export interface ServiceRecordDraft {
  applicant: {
    firstName: string;
    lastName: string;
    dateOfBirth: string;
  };
  contact: {
    email: string;
    phone: string;
    residentialAddress: string;
  };
  relatedParties: Array<{
    relationship: string;
    firstName: string;
    lastName: string;
  }>;
}
