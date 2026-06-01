export {
  ServiceRecordApiError,
  createServiceRecord,
  getServiceRecord,
  getServiceRecords,
  updateServiceRecordStatuses,
  uploadSupportingDocument,
} from './serviceRecordsApi';
export {
  createMockServiceRecord,
  getMockServiceRecord,
  getMockServiceRecords,
  updateMockServiceRecordStatuses,
  uploadMockSupportingDocument,
} from './mockServiceRecordsApi';
export {
  MOCK_SUBMITTED_SERVICE_RECORDS,
  createMockSubmittedServiceRecords,
} from './mockSubmittedRecords';
export { getRuntimeConfig, type RuntimeConfig } from './runtimeConfig';
export { emptyServiceRecordDraft, normaliseServiceRecordDraft } from './serviceRecordDraft';
export {
  serviceRecordWizardSteps,
  validateServiceRecordDraft,
  validateServiceRecordStep,
  type ServiceRecordWizardStep,
} from './serviceRecordValidation';
export type {
  ApplicantDetails,
  ContactDetails,
  RelatedParty,
  ServiceRecord,
  ServiceRecordBatchStatusError,
  ServiceRecordBatchStatusRequest,
  ServiceRecordBatchStatusResponse,
  ServiceRecordDraft,
  ServiceRecordListMeta,
  ServiceRecordListQuery,
  ServiceRecordListResponse,
  ServiceRecordListSortDirection,
  ServiceRecordListSortKey,
  ServiceRecordStatus,
  ServiceRecordStatusCounts,
  ServiceRecordSummary,
  ServiceRecordValidationResult,
  SupportingDocument,
  SupportingDocumentUploadStatus,
} from './serviceRecordTypes';
