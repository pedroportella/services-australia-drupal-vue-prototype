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

    $errors = $this->validatePayload($payload);

    if ($errors !== []) {
      return new JsonResponse([
        'message' => 'Validation failed.',
        'errors' => $errors,
      ], 422);
    }

    return new JsonResponse($this->repository->create($payload), 201);
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, string>
   */
  private function validatePayload(array $payload): array {
    $errors = [];
    $applicant = $this->getArray($payload, 'applicant');
    $contact = $this->getArray($payload, 'contact');

    if ($this->getString($applicant, 'firstName') === '') {
      $errors['applicant.firstName'] = 'Enter the applicant first name.';
    }

    if ($this->getString($applicant, 'lastName') === '') {
      $errors['applicant.lastName'] = 'Enter the applicant last name.';
    }

    if ($this->getString($applicant, 'dateOfBirth') === '') {
      $errors['applicant.dateOfBirth'] = 'Enter the applicant date of birth.';
    }

    $email = $this->getString($contact, 'email');

    if ($email === '') {
      $errors['contact.email'] = 'Enter the applicant email address.';
    }
    elseif (filter_var($email, FILTER_VALIDATE_EMAIL) === FALSE) {
      $errors['contact.email'] = 'Enter a valid email address.';
    }

    if ($this->getString($contact, 'phone') === '') {
      $errors['contact.phone'] = 'Enter the applicant phone number.';
    }

    if ($this->getString($contact, 'residentialAddress') === '') {
      $errors['contact.residentialAddress'] = 'Enter the residential address.';
    }

    foreach ($this->getList($payload, 'relatedParties') as $index => $party) {
      if (
        $this->getString($party, 'relationship') === '' ||
        $this->getString($party, 'firstName') === '' ||
        $this->getString($party, 'lastName') === ''
      ) {
        $errors['relatedParties.' . $index] = 'Complete all related party fields or remove this row.';
      }
    }

    foreach ($this->getList($payload, 'supportingDocuments') as $index => $document) {
      if ($this->getString($document, 'fileName') === '' || $this->getString($document, 'category') === '') {
        $errors['supportingDocuments.' . $index] = 'Choose a document file and category, or remove this row.';
      }
    }

    return $errors;
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<string, mixed>
   */
  private function getArray(array $payload, string $key): array {
    $value = $payload[$key] ?? [];

    return is_array($value) ? $value : [];
  }

  /**
   * @param array<string, mixed> $payload
   *
   * @return array<int, array<string, mixed>>
   */
  private function getList(array $payload, string $key): array {
    $value = $payload[$key] ?? [];

    if (!is_array($value)) {
      return [];
    }

    return array_values(array_filter($value, 'is_array'));
  }

  /**
   * @param array<string, mixed> $payload
   */
  private function getString(array $payload, string $key): string {
    $value = $payload[$key] ?? '';

    return is_string($value) ? trim($value) : '';
  }

}
