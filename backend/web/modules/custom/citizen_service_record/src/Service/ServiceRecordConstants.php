<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordConstants {

  public const STATUS_SUBMITTED = 'SUBMITTED';

  public const STATUS_UNDER_REVIEW = 'UNDER_REVIEW';

  public const STATUS_ACTION_REQUIRED = 'ACTION_REQUIRED';

  public const STATUS_COMPLETED = 'COMPLETED';

  public const STATUS_LABELS = [
    self::STATUS_SUBMITTED => 'Submitted',
    self::STATUS_UNDER_REVIEW => 'Under review',
    self::STATUS_ACTION_REQUIRED => 'Action required',
    self::STATUS_COMPLETED => 'Completed',
  ];

  public const RECORD_ID_PREFIX = 'csr-';

  public const REFERENCE_NUMBER_PREFIX = 'CSR-';

  public const MAX_SUPPORTING_DOCUMENTS = 5;

  public const SUPPORTING_DOCUMENT_MAX_FILE_SIZE_BYTES = 10485760;

  public const SUPPORTING_DOCUMENT_STORAGE_DIRECTORY = 'public://citizen-service-records';

  public const SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS = ['pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx'];

  public const SUPPORTING_DOCUMENT_EXTENSION_MIME_TYPES = [
    'pdf' => ['application/pdf'],
    'png' => ['image/png'],
    'jpg' => ['image/jpeg'],
    'jpeg' => ['image/jpeg'],
    'doc' => ['application/msword'],
    'docx' => ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ];

  private function __construct() {}

  /**
   * @return array<int, string>
   */
  public static function supportingDocumentAcceptedMimeTypes(): array {
    return array_values(array_unique(array_merge(...array_values(self::SUPPORTING_DOCUMENT_EXTENSION_MIME_TYPES))));
  }

  public static function isSupportingDocumentAcceptedMimeType(string $mimeType): bool {
    return in_array(strtolower(trim($mimeType)), self::supportingDocumentAcceptedMimeTypes(), TRUE);
  }

}
