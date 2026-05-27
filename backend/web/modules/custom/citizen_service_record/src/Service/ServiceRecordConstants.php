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
