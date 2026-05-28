export {
  ServiceRecordApiError,
  createServiceRecord,
  getServiceRecord,
  getServiceRecords,
  uploadSupportingDocument,
} from './serviceRecordsApi';
export {
  createMockServiceRecord,
  getMockServiceRecord,
  getMockServiceRecords,
  uploadMockSupportingDocument,
} from './mockServiceRecordsApi';
export { getRuntimeConfig, type RuntimeConfig } from './runtimeConfig';
export type {
  ApplicantDetails,
  ContactDetails,
  RelatedParty,
  ServiceRecord,
  ServiceRecordDraft,
  ServiceRecordStatus,
  ServiceRecordSummary,
  ServiceRecordValidationResult,
  SupportingDocument,
  SupportingDocumentUploadStatus,
} from './serviceRecordTypes';
