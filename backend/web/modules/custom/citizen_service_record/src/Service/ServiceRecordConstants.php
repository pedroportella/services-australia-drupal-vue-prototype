<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordConstants {

  public const STATUS_SUBMITTED = 'SUBMITTED';

  public const RECORD_ID_PREFIX = 'csr-';

  public const REFERENCE_NUMBER_PREFIX = 'CSR-';

  public const MAX_SUPPORTING_DOCUMENTS = 5;

  public const SUPPORTING_DOCUMENT_MAX_FILE_SIZE_BYTES = 10485760;

  public const SUPPORTING_DOCUMENT_STORAGE_DIRECTORY = 'public://citizen-service-records';

  public const SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx'];

  public const SUPPORTING_DOCUMENT_ACCEPTED_MIME_TYPES = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  private function __construct() {}

}
