<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordBatchStatusRequest;
use Drupal\citizen_service_record\Service\ServiceRecordConstants;
use Drupal\citizen_service_record\Service\ServiceRecordRepository;
use Drupal\citizen_service_record\Service\ServiceRecordStatusTransitionValidator;
use Drupal\sqlite\Driver\Database\sqlite\Connection;
use PHPUnit\Framework\TestCase;

final class ServiceRecordStatusTransitionValidatorTest extends TestCase {

  private Connection $database;

  private ServiceRecordStatusTransitionValidator $validator;

  protected function setUp(): void {
    parent::setUp();

    $this->database = new Connection(new \PDO('sqlite::memory:'), [
      'database' => ':memory:',
      'prefix' => '',
    ]);
    $this->database->schema()->createTable('citizen_service_record_application', [
      'fields' => [
        'id' => ['type' => 'varchar', 'length' => 96, 'not null' => TRUE],
        'reference_number' => ['type' => 'varchar', 'length' => 64, 'not null' => TRUE],
        'applicant_name' => ['type' => 'varchar', 'length' => 255, 'not null' => TRUE],
        'status' => ['type' => 'varchar', 'length' => 32, 'not null' => TRUE],
        'submitted_at' => ['type' => 'varchar', 'length' => 64, 'not null' => TRUE],
        'payload' => ['type' => 'text', 'size' => 'big', 'not null' => TRUE],
      ],
      'primary key' => ['id'],
    ]);

    $this->validator = new ServiceRecordStatusTransitionValidator(new ServiceRecordRepository($this->database));
  }

  public function testSubmittedRecordsCanMoveUnderReview(): void {
    $this->insertRecord('submitted-record', ServiceRecordConstants::STATUS_SUBMITTED);

    $result = $this->validator->validate(ServiceRecordBatchStatusRequest::fromPayload([
      'recordIds' => ['submitted-record'],
      'status' => ServiceRecordConstants::STATUS_UNDER_REVIEW,
    ]));

    self::assertSame(['submitted-record'], $result['recordIds']);
    self::assertSame([], $result['errors']);
  }

  public function testMissingAndNonSubmittedRecordsReturnPerRecordErrors(): void {
    $this->insertRecord('under-review-record', ServiceRecordConstants::STATUS_UNDER_REVIEW);
    $this->insertRecord('completed-record', ServiceRecordConstants::STATUS_COMPLETED);
    $this->insertRecord('action-required-record', ServiceRecordConstants::STATUS_ACTION_REQUIRED);

    $result = $this->validator->validate(ServiceRecordBatchStatusRequest::fromPayload([
      'recordIds' => [
        'under-review-record',
        'completed-record',
        'action-required-record',
        'missing-record',
      ],
      'status' => ServiceRecordConstants::STATUS_UNDER_REVIEW,
    ]));

    self::assertSame([], $result['recordIds']);
    self::assertSame([
      [
        'recordId' => 'under-review-record',
        'message' => 'Only submitted records can be marked as under review.',
      ],
      [
        'recordId' => 'completed-record',
        'message' => 'Only submitted records can be marked as under review.',
      ],
      [
        'recordId' => 'action-required-record',
        'message' => 'Only submitted records can be marked as under review.',
      ],
      [
        'recordId' => 'missing-record',
        'message' => 'Record not found.',
      ],
    ], $result['errors']);
  }

  public function testMixedValidAndInvalidRecordsReturnValidIdsAndErrors(): void {
    $this->insertRecord('submitted-record', ServiceRecordConstants::STATUS_SUBMITTED);
    $this->insertRecord('completed-record', ServiceRecordConstants::STATUS_COMPLETED);

    $result = $this->validator->validate(ServiceRecordBatchStatusRequest::fromPayload([
      'recordIds' => [
        'submitted-record',
        'completed-record',
        'missing-record',
      ],
      'status' => ServiceRecordConstants::STATUS_UNDER_REVIEW,
    ]));

    self::assertSame(['submitted-record'], $result['recordIds']);
    self::assertSame([
      [
        'recordId' => 'completed-record',
        'message' => 'Only submitted records can be marked as under review.',
      ],
      [
        'recordId' => 'missing-record',
        'message' => 'Record not found.',
      ],
    ], $result['errors']);
  }

  private function insertRecord(string $id, string $status): void {
    $record = [
      'id' => $id,
      'referenceNumber' => strtoupper($id),
      'applicantName' => 'Test Applicant',
      'status' => $status,
      'submittedAt' => '2026-06-01T00:00:00+10:00',
      'applicant' => [],
      'contact' => [],
      'relatedParties' => [],
      'supportingDocuments' => [],
    ];

    $this->database->insert('citizen_service_record_application')
      ->fields([
        'id' => $id,
        'reference_number' => strtoupper($id),
        'applicant_name' => 'Test Applicant',
        'status' => $status,
        'submitted_at' => '2026-06-01T00:00:00+10:00',
        'payload' => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
      ])
      ->execute();
  }

}
