<?php

namespace Drupal\Tests\citizen_service_record\Unit;

use Drupal\citizen_service_record\Service\ServiceRecordApiResponseFactory;
use PHPUnit\Framework\TestCase;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordApiResponseFactoryTest extends TestCase {

  public function testSuccessResponseKeepsPayloadShapeAndAddsCorrelationHeader(): void {
    $factory = new ServiceRecordApiResponseFactory();
    $request = new Request(server: ['HTTP_X_CORRELATION_ID' => 'review-run-123']);

    $response = $factory->success(['deleted' => TRUE], 200, $request);

    self::assertSame('{"deleted":true}', $response->getContent());
    self::assertSame('review-run-123', $response->headers->get(ServiceRecordApiResponseFactory::CORRELATION_ID_HEADER));
  }

  public function testErrorResponseIncludesSafeCorrelationMetadata(): void {
    $factory = new ServiceRecordApiResponseFactory();
    $request = new Request(server: ['HTTP_X_CORRELATION_ID' => 'support-case-456']);

    $response = $factory->error('Record not found.', 404, $request);
    $payload = json_decode((string) $response->getContent(), TRUE);

    self::assertSame(404, $response->getStatusCode());
    self::assertSame('Record not found.', $payload['message']);
    self::assertSame('support-case-456', $payload['meta']['correlationId']);
    self::assertSame('support-case-456', $response->headers->get(ServiceRecordApiResponseFactory::CORRELATION_ID_HEADER));
  }

  public function testValidationResponsePreservesFieldErrors(): void {
    $factory = new ServiceRecordApiResponseFactory();

    $response = $factory->validationError(['contact.email' => 'Enter a valid email address.']);
    $payload = json_decode((string) $response->getContent(), TRUE);

    self::assertSame(422, $response->getStatusCode());
    self::assertSame('Validation failed.', $payload['message']);
    self::assertSame('Enter a valid email address.', $payload['errors']['contact.email']);
    self::assertIsString($payload['meta']['correlationId']);
  }

  public function testUnsafeCorrelationHeaderIsNotReflected(): void {
    $factory = new ServiceRecordApiResponseFactory();
    $request = new Request(server: ['HTTP_X_CORRELATION_ID' => '<script>alert(1)</script>']);

    $correlationId = $factory->correlationId($request);

    self::assertNotSame('<script>alert(1)</script>', $correlationId);
    self::assertMatchesRegularExpression('/^[a-f0-9]{32}$/', $correlationId);
  }

}
