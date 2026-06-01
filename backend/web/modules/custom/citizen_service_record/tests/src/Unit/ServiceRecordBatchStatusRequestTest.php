<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordBatchStatusRequest;
use PHPUnit\Framework\TestCase;

final class ServiceRecordBatchStatusRequestTest extends TestCase {

  public function testValidPayloadNormalisesRecordIdsAndStatus(): void {
    $request = ServiceRecordBatchStatusRequest::fromPayload([
      'recordIds' => [' record-1 ', 'record-2', 'record-1', '', 42],
      'status' => ' UNDER_REVIEW ',
    ]);

    self::assertTrue($request->isValid());
    self::assertSame([
      'recordIds' => ['record-1', 'record-2', '42'],
      'status' => 'UNDER_REVIEW',
    ], $request->toArray());
  }

  public function testInvalidPayloadReturnsFieldErrors(): void {
    $request = ServiceRecordBatchStatusRequest::fromPayload([
      'recordIds' => ['', []],
      'status' => 'COMPLETED',
    ]);

    self::assertFalse($request->isValid());
    self::assertSame([
      'recordIds' => 'Select at least one service record.',
      'status' => 'Status must be UNDER_REVIEW.',
    ], $request->errors);
  }

  public function testNonObjectPayloadReturnsPayloadError(): void {
    $request = ServiceRecordBatchStatusRequest::fromPayload('invalid');

    self::assertFalse($request->isValid());
    self::assertSame(['payload' => 'Batch status payload must be an object.'], $request->errors);
  }

}
