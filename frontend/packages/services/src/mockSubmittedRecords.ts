import type { ServiceRecord, ServiceRecordStatus } from './serviceRecordTypes';

const mockRecordNames = [
  ['Nina', 'Gademan'],
  ['Megan', 'Bruce'],
  ['Emma', 'Felbermayr'],
  ['Mathilda', 'Paatz'],
  ['Payton', 'Westcott'],
  ['Alba', 'Larsen'],
  ['Lisa', 'Billard'],
  ['Rafaela', 'Ferreira'],
  ['Natalia', 'Granada'],
  ['Ella', 'Lloyd'],
  ['Alisha', 'Palmowski'],
  ['Ella', 'Stevens'],
  ['Esmee', 'Kosterman'],
  ['Ava', 'Dobson'],
  ['Rachel', 'Robertson'],
  ['Autumn', 'Fisher'],
  ['Kaylee', 'Countryman'],
  ['Jade', 'Jacquet'],
  ['Marta', 'Garcia'],
  ['Abbi', 'Pulling'],
  ['Doriane', 'Pin'],
  ['Chloe', 'Chong'],
  ['Bianca', 'Bustamante'],
  ['Lia', 'Block'],
  ['Oscar', 'Piastri'],
  ['Lando', 'Norris'],
  ['Charles', 'Leclerc'],
  ['Lewis', 'Hamilton'],
  ['Max', 'Verstappen'],
  ['Isack', 'Hadjar'],
  ['Kimi', 'Antonelli'],
  ['George', 'Russell'],
  ['Fernando', 'Alonso'],
  ['Lance', 'Stroll'],
  ['Pierre', 'Gasly'],
  ['Franco', 'Colapinto'],
] as const;

const mockStatuses: ServiceRecordStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED'];

function submittedAtForIndex(index: number) {
  const submittedAt = new Date(Date.UTC(2026, 4, 30));
  submittedAt.setUTCDate(submittedAt.getUTCDate() - index);

  return submittedAt.toISOString();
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
