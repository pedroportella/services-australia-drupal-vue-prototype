<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\SupportingDocumentPolicy;
use PHPUnit\Framework\TestCase;

final class SupportingDocumentPolicyTest extends TestCase {

  public function testValidPdfMetadataReturnsNoErrors(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame([], $policy->validateFileMetadata(1024, 'pdf', 'application/pdf'));
  }

  public function testValidMetadataNormalisesExtensionAndMimeType(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame([], $policy->validateFileMetadata(1024, ' JPG ', ' IMAGE/JPEG '));
  }

  public function testOversizedFileReturnsSizeError(): void {
    $policy = new SupportingDocumentPolicy();

    $errors = $policy->validateFileMetadata(11 * 1024 * 1024, 'pdf', 'application/pdf');

    self::assertSame('The document must be 10 MB or smaller.', $errors[0]);
  }

  public function testUnsupportedExtensionReturnsTypeError(): void {
    $policy = new SupportingDocumentPolicy();

    $errors = $policy->validateFileMetadata(1024, 'exe', 'application/pdf');

    self::assertSame('The document type is not supported.', $errors[0]);
  }

  public function testMissingMimeTypeReturnsContentTypeError(): void {
    $policy = new SupportingDocumentPolicy();

    $errors = $policy->validateFileMetadata(1024, 'pdf', '');

    self::assertSame('Unable to confirm the document content type.', $errors[0]);
  }

  public function testUnsupportedMimeTypeReturnsContentTypeError(): void {
    $policy = new SupportingDocumentPolicy();

    $errors = $policy->validateFileMetadata(1024, 'pdf', 'application/x-msdownload');

    self::assertSame('The document content type is not supported.', $errors[0]);
  }

  public function testExtensionMimeMismatchReturnsMismatchError(): void {
    $policy = new SupportingDocumentPolicy();

    $errors = $policy->validateFileMetadata(1024, 'pdf', 'image/png');

    self::assertSame('The document extension does not match the detected content type.', $errors[0]);
  }

  public function testSharedMimeTypeWorksForBothJpegExtensions(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame([], $policy->validateFileMetadata(1024, 'jpg', 'image/jpeg'));
    self::assertSame([], $policy->validateFileMetadata(1024, 'jpeg', 'image/jpeg'));
  }

  public function testSpecificServerMimeTypeTakesPrecedence(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame('image/png', $policy->resolveMimeType(' image/png ', 'application/octet-stream'));
  }

  public function testGenericServerMimeTypeFallsBackToClientMimeType(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame('image/png', $policy->resolveMimeType('application/octet-stream', ' image/png '));
  }

  public function testSafeFilenameRemovesUnsafeCharacters(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame('my-document-.pdf', $policy->safeFilename('my document!.pdf', 'pdf'));
  }

  public function testSafeFilenameProvidesFallback(): void {
    $policy = new SupportingDocumentPolicy();

    self::assertSame('document.pdf', $policy->safeFilename('!!!', 'pdf'));
  }

}
