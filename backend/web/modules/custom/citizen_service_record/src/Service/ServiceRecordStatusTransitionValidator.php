<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordStatusTransitionValidator {

  public function __construct(
    private readonly ServiceRecordRepository $repository,
  ) {}

  /**
   * @return array{recordIds: array<int, string>, errors: array<int, array{recordId: string, message: string}>}
   */
  public function validate(ServiceRecordBatchStatusRequest $request): array {
    $recordsById = $this->repository->findByIds($request->recordIds);
    $validRecordIds = [];
    $errors = [];

    foreach ($request->recordIds as $recordId) {
      $record = $recordsById[$recordId] ?? NULL;

      if ($record === NULL) {
        $errors[] = [
          'recordId' => $recordId,
          'message' => 'Record not found.',
        ];
        continue;
      }

      if (!$this->canTransition((string) ($record['status'] ?? ''), $request->status)) {
        $errors[] = [
          'recordId' => $recordId,
          'message' => 'Only submitted records can be marked as under review.',
        ];
        continue;
      }

      $validRecordIds[] = $recordId;
    }

    return [
      'recordIds' => $validRecordIds,
      'errors' => $errors,
    ];
  }

  private function canTransition(string $currentStatus, string $targetStatus): bool {
    return $currentStatus === ServiceRecordConstants::STATUS_SUBMITTED
      && $targetStatus === ServiceRecordConstants::STATUS_UNDER_REVIEW;
  }

}
