<?php
// backend/web/modules/custom/citizen_service_record/src/Controller/ServiceRecordController.php

namespace Drupal\citizen_service_record\Controller;

use Drupal\citizen_service_record\Service\ServiceRecordRepository;
use Drupal\Core\DependencyInjection\ContainerInjectionInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordController implements ContainerInjectionInterface {

  public function __construct(
    private readonly ServiceRecordRepository $repository,
  ) {}

  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('citizen_service_record.service_record_repository'),
    );
  }

  public function list(): JsonResponse {
    return new JsonResponse($this->repository->findAll());
  }

  public function view(string $id): JsonResponse {
    $record = $this->repository->findById($id);

    if ($record === NULL) {
      return new JsonResponse(['message' => 'Record not found.'], 404);
    }

    return new JsonResponse($record);
  }

  public function store(Request $request): JsonResponse {
    $payload = json_decode($request->getContent(), TRUE);

    if (!is_array($payload)) {
      return new JsonResponse(['message' => 'Invalid JSON payload.'], 400);
    }

    return new JsonResponse($this->repository->create($payload), 201);
  }

}
