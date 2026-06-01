<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordListQuery;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordListQueryTest extends TestCase {

  public function testDefaultsAreAppliedWhenQueryParamsAreMissing(): void {
    $query = ServiceRecordListQuery::fromRequest(Request::create('/api/service-records'));

    self::assertTrue($query->isValid());
    self::assertSame('', $query->search);
    self::assertNull($query->status);
    self::assertSame('submittedAt', $query->sort);
    self::assertSame('descending', $query->direction);
    self::assertSame(1, $query->page);
    self::assertSame(10, $query->pageSize);
  }

  public function testValidQueryParamsAreTrimmedAndNormalised(): void {
    $query = ServiceRecordListQuery::fromRequest(Request::create('/api/service-records', 'GET', [
      'search' => '  Amelia  ',
      'status' => 'UNDER_REVIEW',
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => '2',
      'pageSize' => '20',
    ]));

    self::assertTrue($query->isValid());
    self::assertSame([
      'search' => 'Amelia',
      'status' => 'UNDER_REVIEW',
      'sort' => 'applicantName',
      'direction' => 'ascending',
      'page' => 2,
      'pageSize' => 20,
    ], $query->toArray());
  }

  public function testAllowedSortDirectionsStatusesAndPageSizesAreAccepted(): void {
    foreach (['referenceNumber', 'applicantName', 'status', 'submittedAt'] as $sort) {
      foreach (['ascending', 'descending'] as $direction) {
        foreach (['SUBMITTED', 'UNDER_REVIEW', 'COMPLETED'] as $status) {
          foreach (['10', '20', '50'] as $pageSize) {
            $query = ServiceRecordListQuery::fromRequest(Request::create('/api/service-records', 'GET', [
              'status' => $status,
              'sort' => $sort,
              'direction' => $direction,
              'pageSize' => $pageSize,
            ]));

            self::assertTrue($query->isValid(), sprintf('%s/%s/%s/%s should be valid', $sort, $direction, $status, $pageSize));
          }
        }
      }
    }
  }

  public function testInvalidQueryParamsReturnFieldErrors(): void {
    $query = ServiceRecordListQuery::fromRequest(Request::create('/api/service-records', 'GET', [
      'status' => 'ACTION_REQUIRED',
      'sort' => 'createdAt',
      'direction' => 'up',
      'page' => '0',
      'pageSize' => '15',
    ]));

    self::assertFalse($query->isValid());
    self::assertSame([
      'page' => 'Page must be a positive integer.',
      'status' => 'Status must be one of SUBMITTED, UNDER_REVIEW or COMPLETED.',
      'sort' => 'Sort must be one of referenceNumber, applicantName, status or submittedAt.',
      'direction' => 'Direction must be ascending or descending.',
      'pageSize' => 'Page size must be one of 10, 20 or 50.',
    ], $query->errors);
  }

  public function testEmptyOptionalParamsFallBackToDefaults(): void {
    $query = ServiceRecordListQuery::fromRequest(Request::create('/api/service-records', 'GET', [
      'search' => '   ',
      'status' => '',
      'sort' => '',
      'direction' => '',
      'page' => '',
      'pageSize' => '',
    ]));

    self::assertTrue($query->isValid());
    self::assertSame('', $query->search);
    self::assertNull($query->status);
    self::assertSame('submittedAt', $query->sort);
    self::assertSame('descending', $query->direction);
    self::assertSame(1, $query->page);
    self::assertSame(10, $query->pageSize);
  }

}
