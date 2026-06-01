<?php

namespace Drupal\citizen_service_record\Service;

use Drupal\Core\Database\Connection;
use Drupal\Core\Database\Query\SelectInterface;

final class ServiceRecordRepository {

  private const TABLE = 'citizen_service_record_application';

  private const SORT_FIELD_MAP = [
    'referenceNumber' => 'reference_number',
    'applicantName' => 'applicant_name',
    'status' => 'status',
    'submittedAt' => 'submitted_at',
  ];

  public function __construct(
    private readonly Connection $database,
  ) {}

  /**
   * @return array<int, array<string, mixed>>
   */
  public function findAll(): array {
    return array_map(static fn (array $record): array => self::toSummary($record), $this->readRecords());
  }

  /**
   * @return array{items: array<int, array<string, mixed>>, meta: array<string, mixed>}
   */
  public function findList(ServiceRecordListQuery $listQuery): array {
    $query = $this->basePublicListQuery();

    $this->applyListFilters($query, $listQuery);
    $this->applyListSort($query, $listQuery);
    $query->range(($listQuery->page - 1) * $listQuery->pageSize, $listQuery->pageSize);

    $records = [];

    foreach ($query->execute() as $row) {
      $records[] = self::toSummary($this->rowToRecord((array) $row));
    }

    $totalItems = $this->countPublicRecords($listQuery, TRUE);
    $totalAllItems = $this->countPublicRecords(NULL, FALSE);

    return [
      'items' => $records,
      'meta' => [
        'totalItems' => $totalItems,
        'totalAllItems' => $totalAllItems,
        'page' => $listQuery->page,
        'pageSize' => $listQuery->pageSize,
        'totalPages' => max((int) ceil($totalItems / $listQuery->pageSize), 1),
        'statusCounts' => $this->statusCounts($listQuery),
      ],
    ];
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
   * @param array<int, string> $ids
   *
   * @return array<string, array<string, mixed>>
   */
  public function findByIds(array $ids): array {
    $normalisedIds = array_values(array_filter(array_unique($ids), static fn (string $id): bool => $id !== ''));

    if ($normalisedIds === []) {
      return [];
    }

    $query = $this->database->select(self::TABLE, 'record')
      ->fields('record', [
        'id',
        'reference_number',
        'applicant_name',
        'status',
        'submitted_at',
        'payload',
      ])
      ->condition('id', $normalisedIds, 'IN');
    $records = [];

    foreach ($query->execute() as $row) {
      $record = $this->rowToRecord((array) $row);
      $records[(string) ($record['id'] ?? '')] = $record;
    }

    return $records;
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, mixed>
   */
  public function create(array $payload): array {
    $id = ServiceRecordConstants::RECORD_ID_PREFIX . date('YmdHis') . '-' . bin2hex(random_bytes(3));
    $referenceNumber = ServiceRecordConstants::REFERENCE_NUMBER_PREFIX . date('Y') . '-' . strtoupper(bin2hex(random_bytes(3)));
    $submittedAt = date(DATE_ATOM);

    $record = [
      'id' => $id,
      'referenceNumber' => $referenceNumber,
      'applicantName' => $this->getApplicantName($payload),
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
      'submittedAt' => $submittedAt,
      'applicant' => $this->getArray($payload, 'applicant'),
      'contact' => $this->getArray($payload, 'contact'),
      'relatedParties' => $this->getList($payload, 'relatedParties'),
      'supportingDocuments' => $this->getList($payload, 'supportingDocuments'),
    ];

    $this->database->insert(self::TABLE)
      ->fields([
        'id' => $id,
        'reference_number' => $referenceNumber,
        'applicant_name' => $record['applicantName'],
        'status' => $record['status'],
        'submitted_at' => $submittedAt,
        'payload' => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
      ])
      ->execute();

    return $record;
  }

  public function deleteById(string $id): bool {
    return (bool) $this->database->delete(self::TABLE)
      ->condition('id', $id)
      ->execute();
  }

  /**
   * @param array<int, string> $ids
   *
   * @return array<int, array<string, mixed>>
   */
  public function updateStatusByIds(array $ids, string $status): array {
    $recordsById = $this->findByIds($ids);
    $updatedRecords = [];

    foreach ($ids as $id) {
      $record = $recordsById[$id] ?? NULL;

      if ($record === NULL) {
        continue;
      }

      $record['status'] = $status;
      $this->database->update(self::TABLE)
        ->fields([
          'status' => $status,
          'payload' => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
        ])
        ->condition('id', $id)
        ->execute();

      $updatedRecords[] = self::toSummary($record);
    }

    return $updatedRecords;
  }

  /**
   * @return array<int, array<string, mixed>>
   */
  private function readRecords(): array {
    $query = $this->database->select(self::TABLE, 'record')
      ->fields('record', [
        'id',
        'reference_number',
        'applicant_name',
        'status',
        'submitted_at',
        'payload',
      ])
      ->orderBy('submitted_at', 'DESC');

    $records = [];

    foreach ($query->execute() as $row) {
      $records[] = $this->rowToRecord((array) $row);
    }

    return $records;
  }

  private function basePublicListQuery(): SelectInterface {
    return $this->database->select(self::TABLE, 'record')
      ->fields('record', [
        'id',
        'reference_number',
        'applicant_name',
        'status',
        'submitted_at',
        'payload',
      ])
      ->condition('status', ServiceRecordListQuery::ALLOWED_STATUSES, 'IN');
  }

  private function applyListFilters(SelectInterface $query, ServiceRecordListQuery $listQuery): void {
    $this->applyStatusFilter($query, $listQuery->status);
    $this->applySearchFilter($query, $listQuery->search);
  }

  private function applyStatusFilter(SelectInterface $query, ?string $status): void {
    if ($status !== NULL) {
      $query->condition('status', $status);
    }
  }

  private function applySearchFilter(SelectInterface $query, string $searchValue): void {
    if ($searchValue === '') {
      return;
    }

    $search = '%' . $this->database->escapeLike($searchValue) . '%';
    $searchConditions = $query->orConditionGroup()
      ->condition('id', $search, 'LIKE')
      ->condition('reference_number', $search, 'LIKE')
      ->condition('applicant_name', $search, 'LIKE')
      ->condition('payload', $search, 'LIKE');

    $query->condition($searchConditions);
  }

  private function applyListSort(SelectInterface $query, ServiceRecordListQuery $listQuery): void {
    $direction = $listQuery->direction === 'ascending' ? 'ASC' : 'DESC';
    $sortField = self::SORT_FIELD_MAP[$listQuery->sort] ?? self::SORT_FIELD_MAP[ServiceRecordListQuery::DEFAULT_SORT];

    $query->orderBy($sortField, $direction);
    $query->orderBy('id', 'ASC');
  }

  private function countPublicRecords(?ServiceRecordListQuery $listQuery, bool $includeStatusFilter): int {
    $query = $this->database->select(self::TABLE, 'record')
      ->condition('status', ServiceRecordListQuery::ALLOWED_STATUSES, 'IN');
    $query->addExpression('COUNT(*)', 'record_count');

    if ($listQuery !== NULL) {
      $this->applySearchFilter($query, $listQuery->search);

      if ($includeStatusFilter) {
        $this->applyStatusFilter($query, $listQuery->status);
      }
    }

    return (int) $query->execute()->fetchField();
  }

  /**
   * @return array{all: int, SUBMITTED: int, UNDER_REVIEW: int, COMPLETED: int}
   */
  private function statusCounts(ServiceRecordListQuery $listQuery): array {
    $counts = [
      'all' => 0,
      ServiceRecordConstants::STATUS_SUBMITTED => 0,
      ServiceRecordConstants::STATUS_UNDER_REVIEW => 0,
      ServiceRecordConstants::STATUS_COMPLETED => 0,
    ];
    $query = $this->database->select(self::TABLE, 'record')
      ->fields('record', ['status'])
      ->condition('status', ServiceRecordListQuery::ALLOWED_STATUSES, 'IN')
      ->groupBy('status');
    $query->addExpression('COUNT(*)', 'record_count');
    $this->applySearchFilter($query, $listQuery->search);

    foreach ($query->execute() as $row) {
      $status = (string) $row->status;
      $count = (int) $row->record_count;

      if (array_key_exists($status, $counts)) {
        $counts[$status] = $count;
        $counts['all'] += $count;
      }
    }

    return $counts;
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
      'status' => $record['status'] ?? ServiceRecordConstants::STATUS_SUBMITTED,
      'submittedAt' => $record['submittedAt'] ?? NULL,
    ];
  }

  /**
   * @param array<string, mixed> $row
   *
   * @return array<string, mixed>
   */
  private function rowToRecord(array $row): array {
    $payload = json_decode((string) ($row['payload'] ?? '{}'), TRUE);
    $record = is_array($payload) ? $payload : [];

    $record['id'] = (string) ($row['id'] ?? $record['id'] ?? '');
    $record['referenceNumber'] = (string) ($row['reference_number'] ?? $record['referenceNumber'] ?? '');
    $record['applicantName'] = (string) ($row['applicant_name'] ?? $record['applicantName'] ?? 'Unknown applicant');
    $record['status'] = (string) ($row['status'] ?? $record['status'] ?? ServiceRecordConstants::STATUS_SUBMITTED);
    $record['submittedAt'] = (string) ($row['submitted_at'] ?? $record['submittedAt'] ?? '');

    return $record;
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
