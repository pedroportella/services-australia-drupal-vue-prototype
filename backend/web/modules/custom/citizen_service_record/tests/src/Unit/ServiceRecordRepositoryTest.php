<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordConstants;
use Drupal\citizen_service_record\Service\ServiceRecordListQuery;
use Drupal\citizen_service_record\Service\ServiceRecordRepository;
use Drupal\sqlite\Driver\Database\sqlite\Connection;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordRepositoryTest extends TestCase {

  private Connection $database;

  private ServiceRecordRepository $repository;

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
    $this->repository = new ServiceRecordRepository($this->database);
  }

  public function testFindListUsesDefaultSubmittedDateOrderingAndExcludesPrivateStatuses(): void {
    $this->insertRecord('record-1', 'CSR-0001', 'Nina Gademan', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-2', 'CSR-0002', 'Megan Bruce', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-05-31T00:00:00+10:00');
    $this->insertRecord('record-3', 'CSR-0003', 'Emma Felbermayr', ServiceRecordConstants::STATUS_ACTION_REQUIRED, '2026-06-01T00:00:00+10:00');

    $response = $this->repository->findList($this->query());

    self::assertSame(['record-2', 'record-1'], array_column($response['items'], 'id'));
    self::assertSame(2, $response['meta']['totalItems']);
    self::assertSame(2, $response['meta']['totalAllItems']);
  }

  public function testFindListFiltersByStatusSearchesPayloadAndPaginates(): void {
    $this->insertRecord('record-1', 'CSR-0001', 'Nina Gademan', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00', 'nina@example.gov.au');
    $this->insertRecord('record-2', 'CSR-0002', 'Megan Bruce', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-31T00:00:00+10:00', 'megan@example.gov.au');
    $this->insertRecord('record-3', 'CSR-0003', 'Emma Felbermayr', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-06-01T00:00:00+10:00', 'nina.support@example.gov.au');

    $response = $this->repository->findList($this->query([
      'search' => 'example.gov.au',
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => '2',
      'pageSize' => '10',
    ]));

    self::assertSame([], $response['items']);
    self::assertSame(2, $response['meta']['totalItems']);
    self::assertSame(3, $response['meta']['totalAllItems']);
    self::assertSame(1, $response['meta']['totalPages']);

    $response = $this->repository->findList($this->query([
      'search' => 'example.gov.au',
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => '1',
      'pageSize' => '10',
    ]));

    self::assertSame(['Megan Bruce', 'Nina Gademan'], array_column($response['items'], 'applicantName'));
  }

  public function testFindListUsesIdTieBreakerForStablePagination(): void {
    $this->insertRecord('record-b', 'CSR-0002', 'Same Name', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-a', 'CSR-0001', 'Same Name', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');

    $response = $this->repository->findList($this->query([
      'sort' => 'submittedAt',
      'direction' => 'descending',
    ]));

    self::assertSame(['record-a', 'record-b'], array_column($response['items'], 'id'));
  }

  public function testFindListMapsPublicSortKeysAndDirections(): void {
    $this->insertRecord('record-2', 'CSR-0002', 'Beta Applicant', ServiceRecordConstants::STATUS_COMPLETED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-3', 'CSR-0003', 'Alpha Applicant', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-05-31T00:00:00+10:00');
    $this->insertRecord('record-1', 'CSR-0001', 'Gamma Applicant', ServiceRecordConstants::STATUS_SUBMITTED, '2026-06-01T00:00:00+10:00');

    $byReference = $this->repository->findList($this->query([
      'sort' => 'referenceNumber',
      'direction' => 'ascending',
    ]));
    $byStatus = $this->repository->findList($this->query([
      'sort' => 'status',
      'direction' => 'descending',
    ]));

    self::assertSame(['CSR-0001', 'CSR-0002', 'CSR-0003'], array_column($byReference['items'], 'referenceNumber'));
    self::assertSame([
      ServiceRecordConstants::STATUS_UNDER_REVIEW,
      ServiceRecordConstants::STATUS_SUBMITTED,
      ServiceRecordConstants::STATUS_COMPLETED,
    ], array_column($byStatus['items'], 'status'));
  }

  public function testFindListReturnsSearchScopedStatusCountsBeforeActiveStatusFilter(): void {
    $this->insertRecord('record-1', 'CSR-0001', 'Nina Gademan', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00', 'shared@example.gov.au');
    $this->insertRecord('record-2', 'CSR-0002', 'Megan Bruce', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-05-31T00:00:00+10:00', 'shared@example.gov.au');
    $this->insertRecord('record-3', 'CSR-0003', 'Emma Felbermayr', ServiceRecordConstants::STATUS_COMPLETED, '2026-06-01T00:00:00+10:00', 'emma@example.gov.au');
    $this->insertRecord('record-4', 'CSR-0004', 'Action Person', ServiceRecordConstants::STATUS_ACTION_REQUIRED, '2026-06-02T00:00:00+10:00', 'shared@example.gov.au');

    $response = $this->repository->findList($this->query([
      'search' => 'shared@example.gov.au',
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
    ]));

    self::assertSame(['record-1'], array_column($response['items'], 'id'));
    self::assertSame(1, $response['meta']['totalItems']);
    self::assertSame(3, $response['meta']['totalAllItems']);
    self::assertSame([
      'all' => 2,
      ServiceRecordConstants::STATUS_SUBMITTED => 1,
      ServiceRecordConstants::STATUS_UNDER_REVIEW => 1,
      ServiceRecordConstants::STATUS_COMPLETED => 0,
    ], $response['meta']['statusCounts']);
  }

  public function testFindListReturnsEmptyPaginationMetadata(): void {
    $response = $this->repository->findList($this->query([
      'search' => 'no matching record',
      'page' => '1',
      'pageSize' => '20',
    ]));

    self::assertSame([], $response['items']);
    self::assertSame(0, $response['meta']['totalItems']);
    self::assertSame(0, $response['meta']['totalAllItems']);
    self::assertSame(1, $response['meta']['totalPages']);
    self::assertSame([
      'all' => 0,
      ServiceRecordConstants::STATUS_SUBMITTED => 0,
      ServiceRecordConstants::STATUS_UNDER_REVIEW => 0,
      ServiceRecordConstants::STATUS_COMPLETED => 0,
    ], $response['meta']['statusCounts']);
  }

  public function testUpdateStatusByIdsPersistsColumnAndPayloadStatus(): void {
    $this->insertRecord('record-1', 'CSR-0001', 'Nina Gademan', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-2', 'CSR-0002', 'Megan Bruce', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-31T00:00:00+10:00');

    $updatedRecords = $this->repository->updateStatusByIds(['record-2', 'missing-record'], ServiceRecordConstants::STATUS_UNDER_REVIEW);
    $record = $this->repository->findById('record-2');
    $response = $this->repository->findList($this->query());

    self::assertSame([
      [
        'id' => 'record-2',
        'referenceNumber' => 'CSR-0002',
        'applicantName' => 'Megan Bruce',
        'status' => ServiceRecordConstants::STATUS_UNDER_REVIEW,
        'submittedAt' => '2026-05-31T00:00:00+10:00',
      ],
    ], $updatedRecords);
    self::assertSame(ServiceRecordConstants::STATUS_UNDER_REVIEW, $record['status']);
    self::assertSame([
      'all' => 2,
      ServiceRecordConstants::STATUS_SUBMITTED => 1,
      ServiceRecordConstants::STATUS_UNDER_REVIEW => 1,
      ServiceRecordConstants::STATUS_COMPLETED => 0,
    ], $response['meta']['statusCounts']);
  }

  /**
   * @param array<string, string> $params
   */
  private function query(array $params = []): ServiceRecordListQuery {
    return ServiceRecordListQuery::fromRequest(Request::create('/api/service-records', 'GET', $params));
  }

  private function insertRecord(
    string $id,
    string $referenceNumber,
    string $applicantName,
    string $status,
    string $submittedAt,
    string $email = 'applicant@example.gov.au',
  ): void {
    $record = [
      'id' => $id,
      'referenceNumber' => $referenceNumber,
      'applicantName' => $applicantName,
      'status' => $status,
      'submittedAt' => $submittedAt,
      'applicant' => [],
      'contact' => ['email' => $email],
      'relatedParties' => [],
      'supportingDocuments' => [],
    ];

    $this->database->insert('citizen_service_record_application')
      ->fields([
        'id' => $id,
        'reference_number' => $referenceNumber,
        'applicant_name' => $applicantName,
        'status' => $status,
        'submitted_at' => $submittedAt,
        'payload' => json_encode($record, JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR),
      ])
      ->execute();
  }

}
