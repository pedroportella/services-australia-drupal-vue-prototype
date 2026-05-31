import type { ServiceRecord, ServiceRecordStatus } from './serviceRecordTypes';

const mockRecordNames = [
  ['Amelia', 'Nguyen'],
  ['Oliver', 'Brown'],
  ['Mia', 'Wilson'],
  ['Noah', 'Singh'],
  ['Charlotte', 'Taylor'],
  ['Jack', 'Martin'],
  ['Ava', 'Anderson'],
  ['Henry', 'Clark'],
  ['Grace', 'Walker'],
  ['Leo', 'Hall'],
  ['Isla', 'Young'],
  ['Lucas', 'King'],
  ['Ella', 'Wright'],
  ['William', 'Scott'],
  ['Sophie', 'Green'],
  ['Thomas', 'Baker'],
  ['Ruby', 'Adams'],
  ['Ethan', 'Nelson'],
  ['Chloe', 'Carter'],
  ['James', 'Mitchell'],
  ['Zoe', 'Roberts'],
  ['Liam', 'Phillips'],
  ['Matilda', 'Campbell'],
  ['Benjamin', 'Evans'],
] as const;

const mockStatuses: ServiceRecordStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED'];

function submittedAtForIndex(index: number) {
  const day = 30 - index;

  return `2026-05-${String(day).padStart(2, '0')}T00:00:00.000Z`;
}

function createMockSubmittedRecord([firstName, lastName]: readonly [string, string], index: number): ServiceRecord {
  const sequence = index + 1;
  const referenceNumber = `CSR-DEMO-${String(sequence).padStart(4, '0')}`;
  const status = mockStatuses[index % mockStatuses.length];

  return {
    id: referenceNumber.toLowerCase(),
    referenceNumber,
    applicantName: `${firstName} ${lastName}`,
    status,
    submittedAt: submittedAtForIndex(index),
    applicant: {
      firstName,
      lastName,
      dateOfBirth: `${1984 + (index % 18)}-${String((index % 12) + 1).padStart(2, '0')}-15`,
    },
    contact: {
      email: `${firstName}.${lastName}`.toLowerCase() + '@example.gov.au',
      phone: `04${String(12000000 + index).padStart(8, '0')}`,
      residentialAddress: `${10 + index} Service Street, Brisbane QLD 4000`,
    },
    relatedParties: index % 4 === 0
      ? [{ relationship: 'Nominee', firstName: 'Jordan', lastName: lastName }]
      : [],
    supportingDocuments: [
      {
        fileName: `identity-${referenceNumber.toLowerCase()}.pdf`,
        category: 'identity',
        fileId: `mock-seed-file-${sequence}`,
        mediaId: `mock-seed-media-${sequence}`,
        url: '#',
        fileSize: 250_000 + (index * 1024),
        fileType: 'application/pdf',
        uploadedAt: submittedAtForIndex(index),
        uploadStatus: 'uploaded',
      },
    ],
  };
}

export const MOCK_SUBMITTED_SERVICE_RECORDS: ServiceRecord[] = mockRecordNames.map(createMockSubmittedRecord);

export function createMockSubmittedServiceRecords(): ServiceRecord[] {
  return MOCK_SUBMITTED_SERVICE_RECORDS.map((record) => ({
    ...record,
    applicant: { ...record.applicant },
    contact: { ...record.contact },
    relatedParties: record.relatedParties.map((party) => ({ ...party })),
    supportingDocuments: record.supportingDocuments.map((document) => ({ ...document })),
  }));
}
