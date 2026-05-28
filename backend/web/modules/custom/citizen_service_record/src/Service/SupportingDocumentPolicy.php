<?php

namespace Drupal\citizen_service_record\Service;

final class SupportingDocumentPolicy {

  /**
   * @return array<int, string>
   */
  public function validateFileMetadata(?int $fileSize, string $extension, ?string $mimeType): array {
    $errors = [];
    $normalisedExtension = strtolower(trim($extension));
    $normalisedMimeType = strtolower(trim((string) $mimeType));

    if ($fileSize !== NULL && $fileSize > ServiceRecordConstants::SUPPORTING_DOCUMENT_MAX_FILE_SIZE_BYTES) {
      $errors[] = 'The document must be 10 MB or smaller.';
    }

    if (!in_array($normalisedExtension, ServiceRecordConstants::SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS, TRUE)) {
      $errors[] = 'The document type is not supported.';
      return $errors;
    }

    if ($normalisedMimeType === '') {
      $errors[] = 'Unable to confirm the document content type.';
      return $errors;
    }

    if (!ServiceRecordConstants::isSupportingDocumentAcceptedMimeType($normalisedMimeType)) {
      $errors[] = 'The document content type is not supported.';
      return $errors;
    }

    $expectedMimeTypes = ServiceRecordConstants::SUPPORTING_DOCUMENT_EXTENSION_MIME_TYPES[$normalisedExtension] ?? [];

    if ($expectedMimeTypes !== [] && !in_array($normalisedMimeType, $expectedMimeTypes, TRUE)) {
      $errors[] = 'The document extension does not match the detected content type.';
    }

    return $errors;
  }

  public function resolveMimeType(?string $serverMimeType, ?string $clientMimeType): string {
    $normalisedServerMimeType = strtolower(trim((string) $serverMimeType));
    $normalisedClientMimeType = strtolower(trim((string) $clientMimeType));

    if ($normalisedServerMimeType !== '' && $normalisedServerMimeType !== 'application/octet-stream') {
      return $normalisedServerMimeType;
    }

    return $normalisedClientMimeType;
  }

  public function safeFilename(string $filename, string $extension): string {
    $safeFilename = preg_replace('/[^A-Za-z0-9._-]/', '-', $filename);
    $normalisedExtension = strtolower(trim($extension));

    if (!is_string($safeFilename) || trim($safeFilename, '.-_') === '') {
      return 'document.' . ($normalisedExtension !== '' ? $normalisedExtension : 'upload');
    }

    return $safeFilename;
  }

}
