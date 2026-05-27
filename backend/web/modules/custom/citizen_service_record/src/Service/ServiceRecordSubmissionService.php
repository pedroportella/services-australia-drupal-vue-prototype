<?php

namespace Drupal\citizen_service_record\Service;

final class ServiceRecordSubmissionService {

  public function __construct(
    private readonly ServiceRecordPayloadValidator $payloadValidator,
    private readonly ServiceRecordRepository $repository,
  ) {}

  /**
   * @param array<string, mixed> $payload
   *
   * @return array{record?: array<string, mixed>, errors?: array<string, string>}
   */
  public function create(array $payload): array {
    $errors = $this->payloadValidator->validate($payload);

    if ($errors !== []) {
      return ['errors' => $errors];
    }

    return ['record' => $this->repository->create($payload)];
  }

}
