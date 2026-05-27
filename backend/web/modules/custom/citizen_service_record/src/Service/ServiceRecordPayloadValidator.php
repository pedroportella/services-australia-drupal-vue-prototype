<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordPayloadValidator {

  private const EMAIL_PATTERN = '/^[^\s@]+@[^\s@]+\.[^\s@]+$/';
  private const PHONE_PATTERN = '/^[0-9 +().-]{8,20}$/';
  private const MAX_SUPPORTING_DOCUMENTS = 5;
  private const MAX_DOCUMENT_SIZE_BYTES = 10485760;
  private const ACCEPTED_DOCUMENT_TYPES = [
    'application/pdf',
    'image/png',
    'image/jpeg',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, string>
   */
  public function validate(array $payload): array {
    $errors = [];

    $this->validateApplicant($payload, $errors);
    $this->validateContact($payload, $errors);
    $this->validateRelatedParties($payload, $errors);
    $this->validateSupportingDocuments($payload, $errors);

    return $errors;
  }

  /**
   * @param array<string, mixed> $payload
   * @param array<string, string> $errors
   */
  private function validateApplicant(array $payload, array &$errors): void {
    $applicant = $this->getArray($payload, 'applicant');

    if ($applicant === []) {
      $errors['applicant'] = 'Enter the applicant details.';
    }

    if ($this->getString($applicant, 'firstName') === '') {
      $errors['applicant.firstName'] = 'Enter the applicant first name.';
    }

    if ($this->getString($applicant, 'lastName') === '') {
      $errors['applicant.lastName'] = 'Enter the applicant last name.';
    }

    $dateOfBirth = $this->getString($applicant, 'dateOfBirth');

    if ($dateOfBirth === '') {
      $errors['applicant.dateOfBirth'] = 'Enter the applicant date of birth.';
    }
    elseif (!$this->isIsoDate($dateOfBirth)) {
      $errors['applicant.dateOfBirth'] = 'Enter the applicant date of birth in YYYY-MM-DD format.';
    }
  }

  /**
   * @param array<string, mixed> $payload
   * @param array<string, string> $errors
   */
  private function validateContact(array $payload, array &$errors): void {
    $contact = $this->getArray($payload, 'contact');

    if ($contact === []) {
      $errors['contact'] = 'Enter the contact details.';
    }

    $email = $this->getString($contact, 'email');

    if ($email === '') {
      $errors['contact.email'] = 'Enter the applicant email address.';
    }
    elseif (!preg_match(self::EMAIL_PATTERN, $email)) {
      $errors['contact.email'] = 'Enter a valid email address.';
    }

    $phone = $this->getString($contact, 'phone');

    if ($phone === '') {
      $errors['contact.phone'] = 'Enter the applicant phone number.';
    }
    elseif (!preg_match(self::PHONE_PATTERN, $phone)) {
      $errors['contact.phone'] = 'Enter a valid phone number.';
    }

    if ($this->getString($contact, 'residentialAddress') === '') {
      $errors['contact.residentialAddress'] = 'Enter the residential address.';
    }
  }

  /**
   * @param array<string, mixed> $payload
   * @param array<string, string> $errors
   */
  private function validateRelatedParties(array $payload, array &$errors): void {
    $relatedParties = $payload['relatedParties'] ?? [];

    if (!is_array($relatedParties)) {
      $errors['relatedParties'] = 'Related parties must be supplied as a list.';
      return;
    }

    foreach ($relatedParties as $index => $party) {
      if (!is_array($party)) {
        $errors['relatedParties.' . $index] = 'Complete all related party fields or remove this row.';
        continue;
      }

      if (
        $this->getString($party, 'relationship') === '' ||
        $this->getString($party, 'firstName') === '' ||
        $this->getString($party, 'lastName') === ''
      ) {
        $errors['relatedParties.' . $index] = 'Complete all related party fields or remove this row.';
      }
    }
  }

  /**
   * @param array<string, mixed> $payload
   * @param array<string, string> $errors
   */
  private function validateSupportingDocuments(array $payload, array &$errors): void {
    $supportingDocuments = $payload['supportingDocuments'] ?? [];

    if (!is_array($supportingDocuments)) {
      $errors['supportingDocuments'] = 'Supporting documents must be supplied as a list.';
      return;
    }

    if (count($supportingDocuments) > self::MAX_SUPPORTING_DOCUMENTS) {
      $errors['supportingDocuments'] = 'Upload no more than ' . self::MAX_SUPPORTING_DOCUMENTS . ' supporting documents.';
    }

    foreach ($supportingDocuments as $index => $document) {
      if (!is_array($document)) {
        $errors['supportingDocuments.' . $index . '.fileName'] = 'Upload a document file or remove this row.';
        continue;
      }

      if ($this->getString($document, 'fileId') === '' || $this->getString($document, 'fileName') === '') {
        $errors['supportingDocuments.' . $index . '.fileName'] = 'Upload a document file or remove this row.';
      }

      if ($this->getString($document, 'category') === '') {
        $errors['supportingDocuments.' . $index . '.category'] = 'Select a document category.';
      }

      $fileSize = $document['fileSize'] ?? NULL;

      if ($fileSize !== NULL && (!is_numeric($fileSize) || (float) $fileSize > self::MAX_DOCUMENT_SIZE_BYTES)) {
        $errors['supportingDocuments.' . $index . '.fileName'] = 'Choose a file smaller than 10 MB.';
      }

      $fileType = $this->getString($document, 'fileType');

      if ($fileType !== '' && !in_array($fileType, self::ACCEPTED_DOCUMENT_TYPES, TRUE)) {
        $errors['supportingDocuments.' . $index . '.fileName'] = 'Choose a PDF, PNG, JPG, DOC or DOCX file.';
      }
    }
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, mixed>
   */
  private function getArray(array $payload, string $key): array {
    $value = $payload[$key] ?? [];

    return is_array($value) ? $value : [];
  }

  /**
   * @param array<string, mixed> $payload
   */
  private function getString(array $payload, string $key): string {
    $value = $payload[$key] ?? '';

    return is_string($value) ? trim($value) : '';
  }

  private function isIsoDate(string $value): bool {
    $date = \DateTimeImmutable::createFromFormat('!Y-m-d', $value);

    return $date instanceof \DateTimeImmutable && $date->format('Y-m-d') === $value;
  }

}
