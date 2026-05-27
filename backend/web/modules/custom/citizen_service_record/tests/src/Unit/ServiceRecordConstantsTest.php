<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordConstants;
use PHPUnit\Framework\TestCase;

final class ServiceRecordConstantsTest extends TestCase {

  public function testStatusLabelsCoverAllKnownStatuses(): void {
    self::assertSame(
      [
        ServiceRecordConstants::STATUS_SUBMITTED,
        ServiceRecordConstants::STATUS_UNDER_REVIEW,
        ServiceRecordConstants::STATUS_ACTION_REQUIRED,
        ServiceRecordConstants::STATUS_COMPLETED,
      ],
      array_keys(ServiceRecordConstants::STATUS_LABELS)
    );
  }

  public function testAcceptedMimeTypesAreDerivedFromExtensionMap(): void {
    $expectedMimeTypes = array_values(array_unique(array_merge(...array_values(ServiceRecordConstants::SUPPORTING_DOCUMENT_EXTENSION_MIME_TYPES))));

    self::assertSame($expectedMimeTypes, ServiceRecordConstants::supportingDocumentAcceptedMimeTypes());
  }

  public function testAllowedExtensionsAreBackedByMimeMap(): void {
    self::assertSame(
      ServiceRecordConstants::SUPPORTING_DOCUMENT_ALLOWED_EXTENSIONS,
      array_keys(ServiceRecordConstants::SUPPORTING_DOCUMENT_EXTENSION_MIME_TYPES)
    );
  }

  public function testAcceptedMimeTypeCheckNormalisesInput(): void {
    self::assertTrue(ServiceRecordConstants::isSupportingDocumentAcceptedMimeType(' IMAGE/JPEG '));
    self::assertFalse(ServiceRecordConstants::isSupportingDocumentAcceptedMimeType('application/x-msdownload'));
  }

}
