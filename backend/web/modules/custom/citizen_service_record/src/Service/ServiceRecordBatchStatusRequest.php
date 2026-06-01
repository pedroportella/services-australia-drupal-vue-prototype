<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordBatchStatusRequest {

  public const ALLOWED_TARGET_STATUSES = [
    ServiceRecordConstants::STATUS_UNDER_REVIEW,
  ];

  /**
   * @param array<int, string> $recordIds
   * @param array<string, string> $errors
   */
  private function __construct(
    public readonly array $recordIds,
    public readonly string $status,
    public readonly array $errors = [],
  ) {}

  /**
   * @param mixed $payload
   */
  public static function fromPayload(mixed $payload): self {
    $errors = [];

    if (!is_array($payload)) {
      return new self([], '', ['payload' => 'Batch status payload must be an object.']);
    }

    $recordIds = self::normaliseRecordIds($payload['recordIds'] ?? NULL);
    $status = self::normaliseString($payload['status'] ?? NULL);

    if ($recordIds === []) {
      $errors['recordIds'] = 'Select at least one service record.';
    }

    if (!in_array($status, self::ALLOWED_TARGET_STATUSES, TRUE)) {
      $errors['status'] = 'Status must be UNDER_REVIEW.';
    }

    return new self($recordIds, $status, $errors);
  }

  public function isValid(): bool {
    return $this->errors === [];
  }

  /**
   * @return array<string, mixed>
   */
  public function toArray(): array {
    return [
      'recordIds' => $this->recordIds,
      'status' => $this->status,
    ];
  }

  /**
   * @return array<int, string>
   */
  private static function normaliseRecordIds(mixed $value): array {
    if (!is_array($value)) {
      return [];
    }

    $recordIds = [];

    foreach ($value as $recordId) {
      if (!is_scalar($recordId)) {
        continue;
      }

      $normalisedRecordId = trim((string) $recordId);

      if ($normalisedRecordId !== '' && !in_array($normalisedRecordId, $recordIds, TRUE)) {
        $recordIds[] = $normalisedRecordId;
      }
    }

    return $recordIds;
  }

  private static function normaliseString(mixed $value): string {
    return is_scalar($value) ? trim((string) $value) : '';
  }

}
