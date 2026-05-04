<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordRepository {

  private const STORAGE_FILE = '/tmp/citizen-service-records.json';

  /**
   * @return array<int, array<string, mixed>>
   */
  public function findAll(): array {
    $records = $this->readRecords();

    usort($records, static function (array $left, array $right): int {
      return strcmp((string) ($right['submittedAt'] ?? ''), (string) ($left['submittedAt'] ?? ''));
    });

    return array_map(static fn (array $record): array => self::toSummary($record), $records);
  }

  /**
   * @return array<int, array<string, mixed>>
   */
  public function findAllForAdmin(): array {
    return $this->readRecords();
  }

  /**
   * @return array<string, mixed>|null
   */
  public function findById(string $id): ?array {
    foreach ($this->readRecords() as $record) {
      if (($record['id'] ?? NULL) === $id) {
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
    $records = $this->readRecords();
    $sequence = count($records) + 1;
    $id = 'csr-' . date('YmdHis') . '-' . str_pad((string) $sequence, 4, '0', STR_PAD_LEFT);

    $record = [
      'id' => $id,
      'referenceNumber' => 'CSR-' . date('Y') . '-' . str_pad((string) $sequence, 4, '0', STR_PAD_LEFT),
      'applicantName' => $this->getApplicantName($payload),
      'status' => 'SUBMITTED',
      'submittedAt' => date(DATE_ATOM),
      'applicant' => $this->getArray($payload, 'applicant'),
      'contact' => $this->getArray($payload, 'contact'),
      'relatedParties' => $this->getList($payload, 'relatedParties'),
      'supportingDocuments' => $this->getList($payload, 'supportingDocuments'),
    ];

    $records[] = $record;
    $this->writeRecords($records);

    return $record;
  }

  /**
   * @return array<int, array<string, mixed>>
   */
  private function readRecords(): array {
    if (!file_exists(self::STORAGE_FILE)) {
      return [
        [
          'id' => 'demo-001',
          'referenceNumber' => 'CSR-2026-0001',
          'applicantName' => 'Demo Applicant',
          'status' => 'SUBMITTED',
          'submittedAt' => '2026-04-30T00:00:00+10:00',
          'applicant' => [
            'firstName' => 'Demo',
            'lastName' => 'Applicant',
            'dateOfBirth' => '1985-01-01',
          ],
          'contact' => [
            'email' => 'demo.applicant@example.gov.au',
            'phone' => '+61 400 000 000',
            'residentialAddress' => '1 Demo Street, Brisbane QLD 4000',
          ],
          'relatedParties' => [],
          'supportingDocuments' => [],
        ],
      ];
    }

    $json = file_get_contents(self::STORAGE_FILE);
    $records = json_decode($json === FALSE ? '[]' : $json, TRUE);

    return is_array($records) ? array_values(array_filter($records, 'is_array')) : [];
  }

  /**
   * @param array<int, array<string, mixed>> $records
   */
  private function writeRecords(array $records): void {
    file_put_contents(self::STORAGE_FILE, json_encode($records, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
  }

  /**
   * @param array<string, mixed> $record
   *
   * @return array<string, mixed>
   */
  private static function toSummary(array $record): array {
    return [
      'id' => $record['id'] ?? '',
      'referenceNumber' => $record['referenceNumber'] ?? '',
      'applicantName' => $record['applicantName'] ?? 'Unknown applicant',
      'status' => $record['status'] ?? 'SUBMITTED',
      'submittedAt' => $record['submittedAt'] ?? NULL,
    ];
  }

  /**
   * @param array<string, mixed> $payload
   */
  private function getApplicantName(array $payload): string {
    $applicant = $this->getArray($payload, 'applicant');
    $firstName = is_string($applicant['firstName'] ?? NULL) ? $applicant['firstName'] : '';
    $lastName = is_string($applicant['lastName'] ?? NULL) ? $applicant['lastName'] : '';
    $name = trim($firstName . ' ' . $lastName);

    return $name !== '' ? $name : 'Unknown applicant';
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
   *
   * @return array<int, array<string, mixed>>
   */
  private function getList(array $payload, string $key): array {
    $value = $payload[$key] ?? [];

    if (!is_array($value)) {
      return [];
    }

    return array_values(array_filter($value, 'is_array'));
  }

}
