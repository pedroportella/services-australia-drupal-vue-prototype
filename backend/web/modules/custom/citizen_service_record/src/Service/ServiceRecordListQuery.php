<?php

namespace Drupal\citizen_service_record\Service;

use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordListQuery {

  public const DEFAULT_SORT = 'submittedAt';

  public const DEFAULT_DIRECTION = 'descending';

  public const DEFAULT_PAGE = 1;

  public const DEFAULT_PAGE_SIZE = 10;

  public const ALLOWED_STATUSES = [
    ServiceRecordConstants::STATUS_SUBMITTED,
    ServiceRecordConstants::STATUS_UNDER_REVIEW,
    ServiceRecordConstants::STATUS_COMPLETED,
  ];

  public const ALLOWED_SORTS = [
    'referenceNumber',
    'applicantName',
    'status',
    'submittedAt',
  ];

  public const ALLOWED_DIRECTIONS = [
    'ascending',
    'descending',
  ];

  public const ALLOWED_PAGE_SIZES = [
    10,
    20,
    50,
  ];

  /**
   * @param array<string, string> $errors
   */
  private function __construct(
    public readonly string $search,
    public readonly ?string $status,
    public readonly string $sort,
    public readonly string $direction,
    public readonly int $page,
    public readonly int $pageSize,
    public readonly array $errors = [],
  ) {}

  public static function fromRequest(Request $request): self {
    $errors = [];
    $search = trim((string) $request->query->get('search', ''));
    $status = self::normaliseOptionalString($request->query->get('status'));
    $sort = self::normaliseOptionalString($request->query->get('sort')) ?? self::DEFAULT_SORT;
    $direction = self::normaliseOptionalString($request->query->get('direction')) ?? self::DEFAULT_DIRECTION;
    $page = self::normalisePositiveInteger($request->query->get('page'), self::DEFAULT_PAGE, 'page', $errors);
    $pageSize = self::normalisePositiveInteger($request->query->get('pageSize'), self::DEFAULT_PAGE_SIZE, 'pageSize', $errors);

    if ($status !== NULL && !in_array($status, self::ALLOWED_STATUSES, TRUE)) {
      $errors['status'] = 'Status must be one of SUBMITTED, UNDER_REVIEW or COMPLETED.';
    }

    if (!in_array($sort, self::ALLOWED_SORTS, TRUE)) {
      $errors['sort'] = 'Sort must be one of referenceNumber, applicantName, status or submittedAt.';
    }

    if (!in_array($direction, self::ALLOWED_DIRECTIONS, TRUE)) {
      $errors['direction'] = 'Direction must be ascending or descending.';
    }

    if (!in_array($pageSize, self::ALLOWED_PAGE_SIZES, TRUE)) {
      $errors['pageSize'] = 'Page size must be one of 10, 20 or 50.';
    }

    return new self(
      search: $search,
      status: $status,
      sort: $sort,
      direction: $direction,
      page: $page,
      pageSize: $pageSize,
      errors: $errors,
    );
  }

  public function isValid(): bool {
    return $this->errors === [];
  }

  /**
   * @return array<string, mixed>
   */
  public function toArray(): array {
    return [
      'search' => $this->search,
      'status' => $this->status,
      'sort' => $this->sort,
      'direction' => $this->direction,
      'page' => $this->page,
      'pageSize' => $this->pageSize,
    ];
  }

  private static function normaliseOptionalString(mixed $value): ?string {
    if ($value === NULL) {
      return NULL;
    }

    $normalised = trim((string) $value);

    return $normalised === '' ? NULL : $normalised;
  }

  /**
   * @param array<string, string> $errors
   */
  private static function normalisePositiveInteger(mixed $value, int $default, string $field, array &$errors): int {
    if ($value === NULL || trim((string) $value) === '') {
      return $default;
    }

    $normalised = trim((string) $value);

    if (!ctype_digit($normalised) || (int) $normalised < 1) {
      $errors[$field] = $field === 'page'
        ? 'Page must be a positive integer.'
        : 'Page size must be one of 10, 20 or 50.';
      return $default;
    }

    return (int) $normalised;
  }

}
