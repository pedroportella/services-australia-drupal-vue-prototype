<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordPayloadValidator;
use PHPUnit\Framework\TestCase;

final class ServiceRecordPayloadValidatorTest extends TestCase {

  public function testValidPayloadReturnsNoErrors(): void {
    $validator = new ServiceRecordPayloadValidator();

    self::assertSame([], $validator->validate($this->validPayload()));
  }

  public function testRequiredApplicantAndContactFieldsReturnFieldErrors(): void {
    $validator = new ServiceRecordPayloadValidator();

    $errors = $validator->validate([
      'applicant' => [
        'firstName' => '',
        'lastName' => '',
        'dateOfBirth' => '',
      ],
      'contact' => [
        'email' => '',
        'phone' => '',
        'residentialAddress' => '',
      ],
      'relatedParties' => [],
      'supportingDocuments' => [],
    ]);

    self::assertSame('Enter the applicant first name.', $errors['applicant.firstName']);
    self::assertSame('Enter the applicant last name.', $errors['applicant.lastName']);
    self::assertSame('Enter the applicant date of birth.', $errors['applicant.dateOfBirth']);
    self::assertSame('Enter the applicant email address.', $errors['contact.email']);
    self::assertSame('Enter the applicant phone number.', $errors['contact.phone']);
    self::assertSame('Enter the residential address.', $errors['contact.residentialAddress']);
  }

  public function testInvalidFormatsReturnFieldErrors(): void {
    $validator = new ServiceRecordPayloadValidator();
    $payload = $this->validPayload();
    $payload['applicant']['dateOfBirth'] = '31/12/1999';
    $payload['contact']['email'] = 'not-an-email';
    $payload['contact']['phone'] = 'abc';

    $errors = $validator->validate($payload);

    self::assertSame('Enter the applicant date of birth in YYYY-MM-DD format.', $errors['applicant.dateOfBirth']);
    self::assertSame('Enter a valid email address.', $errors['contact.email']);
    self::assertSame('Enter a valid phone number.', $errors['contact.phone']);
  }

  public function testRelatedPartiesMustBeAListOfCompleteRows(): void {
    $validator = new ServiceRecordPayloadValidator();
    $payload = $this->validPayload();
    $payload['relatedParties'] = [
      [
        'relationship' => 'Parent',
        'firstName' => 'Ari',
        'lastName' => '',
      ],
    ];

    $errors = $validator->validate($payload);

    self::assertSame('Complete all related party fields or remove this row.', $errors['relatedParties.0']);

    $payload['relatedParties'] = 'invalid';

    $errors = $validator->validate($payload);

    self::assertSame('Related parties must be supplied as a list.', $errors['relatedParties']);
  }

  public function testSupportingDocumentsReturnFrontendAlignedFieldErrors(): void {
    $validator = new ServiceRecordPayloadValidator();
    $payload = $this->validPayload();
    $payload['supportingDocuments'] = [
      [
        'fileId' => '',
        'fileName' => '',
        'category' => '',
      ],
      [
        'fileId' => '1',
        'fileName' => 'unsafe.exe',
        'category' => 'Identity',
        'fileSize' => 1024,
        'fileType' => 'application/x-msdownload',
      ],
    ];

    $errors = $validator->validate($payload);

    self::assertSame('Upload a document file or remove this row.', $errors['supportingDocuments.0.fileName']);
    self::assertSame('Select a document category.', $errors['supportingDocuments.0.category']);
    self::assertSame('Choose a PDF, PNG, JPG, DOC or DOCX file.', $errors['supportingDocuments.1.fileName']);
  }

  public function testSupportingDocumentSizeReturnsFileError(): void {
    $validator = new ServiceRecordPayloadValidator();
    $payload = $this->validPayload();
    $payload['supportingDocuments'] = [
      [
        'fileId' => '1',
        'fileName' => 'large-document.pdf',
        'category' => 'Identity',
        'fileSize' => 11 * 1024 * 1024,
        'fileType' => 'application/pdf',
      ],
    ];

    $errors = $validator->validate($payload);

    self::assertSame('Choose a file smaller than 10 MB.', $errors['supportingDocuments.0.fileName']);
  }

  public function testSupportingDocumentLimitReturnsListError(): void {
    $validator = new ServiceRecordPayloadValidator();
    $payload = $this->validPayload();
    $payload['supportingDocuments'] = array_fill(0, 6, [
      'fileId' => '1',
      'fileName' => 'document.pdf',
      'category' => 'Identity',
      'fileSize' => 1024,
      'fileType' => 'application/pdf',
    ]);

    $errors = $validator->validate($payload);

    self::assertSame('Upload no more than 5 supporting documents.', $errors['supportingDocuments']);
  }

  /**
   * @return array<string, mixed>
   */
  private function validPayload(): array {
    return [
      'applicant' => [
        'firstName' => 'Maria',
        'lastName' => 'da Silva',
        'dateOfBirth' => '1999-12-31',
      ],
      'contact' => [
        'email' => 'maria.dasilva@example.com',
        'phone' => '0499888777',
        'residentialAddress' => '100 Anzac Avenue, Brisbane',
      ],
      'relatedParties' => [],
      'supportingDocuments' => [],
    ];
  }

}
