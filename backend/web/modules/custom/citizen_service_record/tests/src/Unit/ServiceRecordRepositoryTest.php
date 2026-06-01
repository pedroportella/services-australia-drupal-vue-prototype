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
    $this->insertRecord('record-1', 'CSR-0001', 'Amelia Nguyen', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-2', 'CSR-0002', 'Oliver Brown', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-05-31T00:00:00+10:00');
    $this->insertRecord('record-3', 'CSR-0003', 'Mia Wilson', ServiceRecordConstants::STATUS_ACTION_REQUIRED, '2026-06-01T00:00:00+10:00');

    $records = $this->repository->findList($this->query());

    self::assertSame(['record-2', 'record-1'], array_column($records, 'id'));
  }

  public function testFindListFiltersByStatusSearchesPayloadAndPaginates(): void {
    $this->insertRecord('record-1', 'CSR-0001', 'Amelia Nguyen', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00', 'amelia@example.gov.au');
    $this->insertRecord('record-2', 'CSR-0002', 'Oliver Brown', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-31T00:00:00+10:00', 'oliver@example.gov.au');
    $this->insertRecord('record-3', 'CSR-0003', 'Mia Wilson', ServiceRecordConstants::STATUS_UNDER_REVIEW, '2026-06-01T00:00:00+10:00', 'amelia.support@example.gov.au');

    $records = $this->repository->findList($this->query([
      'search' => 'example.gov.au',
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => '2',
      'pageSize' => '10',
    ]));

    self::assertSame([], $records);

    $records = $this->repository->findList($this->query([
      'search' => 'example.gov.au',
      'status' => ServiceRecordConstants::STATUS_SUBMITTED,
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => '1',
      'pageSize' => '10',
    ]));

    self::assertSame(['Amelia Nguyen', 'Oliver Brown'], array_column($records, 'applicantName'));
  }

  public function testFindListUsesIdTieBreakerForStablePagination(): void {
    $this->insertRecord('record-b', 'CSR-0002', 'Same Name', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');
    $this->insertRecord('record-a', 'CSR-0001', 'Same Name', ServiceRecordConstants::STATUS_SUBMITTED, '2026-05-30T00:00:00+10:00');

    $records = $this->repository->findList($this->query([
      'sort' => 'submittedAt',
      'direction' => 'descending',
    ]));

    self::assertSame(['record-a', 'record-b'], array_column($records, 'id'));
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
