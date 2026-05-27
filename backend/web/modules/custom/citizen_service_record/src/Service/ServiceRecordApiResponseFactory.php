<?php

namespace Drupal\citizen_service_record\Service;

use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordApiResponseFactory {

  public const CORRELATION_ID_HEADER = 'X-Correlation-ID';

  public function success(array $payload, int $status = 200, ?Request $request = NULL): JsonResponse {
    $correlationId = $this->correlationId($request);

    return $this->withCorrelationHeader(new JsonResponse($payload, $status), $correlationId);
  }

  /**
   * @param array<string, mixed> $extra
   */
  public function error(string $message, int $status, ?Request $request = NULL, array $extra = []): JsonResponse {
    $correlationId = $this->correlationId($request);
    $payload = array_merge(
      ['message' => $message],
      $extra,
      [
        'meta' => [
          'correlationId' => $correlationId,
        ],
      ],
    );

    return $this->withCorrelationHeader(new JsonResponse($payload, $status), $correlationId);
  }

  /**
   * @param array<string, string> $errors
   */
  public function validationError(array $errors, ?Request $request = NULL): JsonResponse {
    return $this->error('Validation failed.', 422, $request, ['errors' => $errors]);
  }

  public function correlationId(?Request $request = NULL): string {
    $headerValue = $request?->headers->get(self::CORRELATION_ID_HEADER);

    if (is_string($headerValue) && preg_match('/^[A-Za-z0-9._:-]{8,128}$/', $headerValue) === 1) {
      return $headerValue;
    }

    return bin2hex(random_bytes(16));
  }

  private function withCorrelationHeader(JsonResponse $response, string $correlationId): JsonResponse {
    $response->headers->set(self::CORRELATION_ID_HEADER, $correlationId);

    return $response;
  }

}
