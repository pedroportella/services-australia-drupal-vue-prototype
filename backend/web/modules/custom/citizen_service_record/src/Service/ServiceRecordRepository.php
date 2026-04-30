<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordRepository {

  /**
   * @return array<int, array<string, mixed>>
   */
  public function findAll(): array {
    return [
      [
        'id' => 'demo-001',
        'referenceNumber' => 'CSR-2026-0001',
        'applicantName' => 'Demo Applicant',
        'status' => 'SUBMITTED',
        'submittedAt' => '2026-04-30T00:00:00+10:00',
      ],
    ];
  }

  /**
   * @return array<string, mixed>|null
   */
  public function findById(string $id): ?array {
    foreach ($this->findAll() as $record) {
      if ($record['id'] === $id) {
        return $record;
      }
    }

    return NULL;
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, mixed>
   */
  public function create(array $payload): array {
    return [
      'id' => 'demo-created-record',
      'referenceNumber' => 'CSR-2026-NEW',
      'applicantName' => $this->getApplicantName($payload),
      'status' => 'SUBMITTED',
      'submittedAt' => date(DATE_ATOM),
    ];
  }

  /**
   * @param array<string, mixed> $payload
   */
  private function getApplicantName(array $payload): string {
    $applicant = $payload['applicant'] ?? [];

    if (!is_array($applicant)) {
      return 'Unknown applicant';
    }

    $firstName = is_string($applicant['firstName'] ?? NULL) ? $applicant['firstName'] : '';
    $lastName = is_string($applicant['lastName'] ?? NULL) ? $applicant['lastName'] : '';
    $name = trim($firstName . ' ' . $lastName);

    return $name !== '' ? $name : 'Unknown applicant';
  }

}
