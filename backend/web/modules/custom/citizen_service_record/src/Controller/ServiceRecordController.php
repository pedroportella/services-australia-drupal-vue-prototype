<?php
// backend/web/modules/custom/citizen_service_record/src/Controller/ServiceRecordController.php

namespace Drupal\citizen_service_record\Controller;

use Drupal\citizen_service_record\Service\ServiceRecordRepository;
use Drupal\Core\DependencyInjection\ContainerInjectionInterface;
use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileSystemInterface;
use Drupal\Core\Render\Markup;
use Drupal\file\FileRepositoryInterface;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordController implements ContainerInjectionInterface {

  public function __construct(
    private readonly ServiceRecordRepository $repository,
    private readonly FileRepositoryInterface $fileRepository,
    private readonly FileSystemInterface $fileSystem,
    private readonly EntityTypeManagerInterface $entityTypeManager,
  ) {}

  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('citizen_service_record.service_record_repository'),
      $container->get('file.repository'),
      $container->get('file_system'),
      $container->get('entity_type.manager'),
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

  public function uploadDocument(Request $request): JsonResponse {
    $uploadedFile = $request->files->get('file');

    if ($uploadedFile === NULL) {
      return new JsonResponse(['message' => 'Choose a document to upload.'], 422);
    }

    if ($uploadedFile->getSize() !== NULL && $uploadedFile->getSize() > 10 * 1024 * 1024) {
      return new JsonResponse(['message' => 'The document must be 10 MB or smaller.'], 422);
    }

    $allowedExtensions = ['pdf', 'png', 'jpg', 'jpeg', 'doc', 'docx'];
    $extension = strtolower((string) $uploadedFile->getClientOriginalExtension());

    if (!in_array($extension, $allowedExtensions, TRUE)) {
      return new JsonResponse(['message' => 'The document type is not supported.'], 422);
    }

    $directory = 'public://citizen-service-records';
    $this->fileSystem->prepareDirectory($directory, FileSystemInterface::CREATE_DIRECTORY | FileSystemInterface::MODIFY_PERMISSIONS);

    $contents = file_get_contents($uploadedFile->getRealPath());

    if ($contents === FALSE) {
      return new JsonResponse(['message' => 'Unable to read the uploaded document.'], 500);
    }

    $safeFilename = preg_replace('/[^A-Za-z0-9._-]/', '-', $uploadedFile->getClientOriginalName()) ?: 'document.' . $extension;
    $file = $this->fileRepository->writeData($contents, $directory . '/' . $safeFilename, FileSystemInterface::EXISTS_RENAME);
    $file->setPermanent();
    $file->save();

    $mediaId = $this->createDocumentMedia((int) $file->id(), $safeFilename);

    return new JsonResponse([
      'fileId' => (string) $file->id(),
      'mediaId' => $mediaId,
      'fileName' => $file->getFilename(),
      'fileSize' => (int) $file->getSize(),
      'fileType' => $file->getMimeType() ?: $uploadedFile->getMimeType() ?: 'application/octet-stream',
      'url' => $file->createFileUrl(FALSE),
      'uploadedAt' => date(DATE_ATOM),
    ], 201);
  }

  public function adminList(): array {
    $records = $this->repository->findAllForAdmin();
    $documentCount = 0;
    $rows = '';

    foreach ($records as $record) {
      $documents = $this->getList($record, 'supportingDocuments');
      $documentCount += count($documents);
      $documentLabels = [];

      foreach ($documents as $document) {
        $fileName = htmlspecialchars($this->getString($document, 'fileName'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $category = htmlspecialchars($this->getString($document, 'category'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $url = $this->getString($document, 'url');
        $label = $url !== ''
          ? '<a href="' . htmlspecialchars($url, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '">' . $fileName . '</a>'
          : $fileName;
        $documentLabels[] = $category !== '' ? $label . ' <span class="csr-admin-muted">(' . $category . ')</span>' : $label;
      }

      $rows .= '<tr>';
      $rows .= '<td>' . htmlspecialchars((string) ($record['referenceNumber'] ?? ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</td>';
      $rows .= '<td>' . htmlspecialchars((string) ($record['applicantName'] ?? 'Unknown applicant'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</td>';
      $rows .= '<td>' . htmlspecialchars((string) ($record['status'] ?? 'SUBMITTED'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</td>';
      $rows .= '<td>' . htmlspecialchars((string) ($record['submittedAt'] ?? 'Not available'), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</td>';
      $rows .= '<td>' . ($documentLabels === [] ? '<span class="csr-admin-muted">No files</span>' : implode('<br>', $documentLabels)) . '</td>';
      $rows .= '</tr>';
    }

    if ($rows === '') {
      $rows = '<tr><td colspan="5">No applications have been submitted yet.</td></tr>';
    }

    $html = '<div class="csr-admin-summary">';
    $html .= '<div class="csr-admin-stat"><span>Applications</span><strong>' . count($records) . '</strong></div>';
    $html .= '<div class="csr-admin-stat"><span>Uploaded files</span><strong>' . $documentCount . '</strong></div>';
    $html .= '</div>';
    $html .= '<table><thead><tr><th>Reference</th><th>Applicant</th><th>Status</th><th>Submitted</th><th>Files</th></tr></thead><tbody>' . $rows . '</tbody></table>';

    return [
      '#markup' => Markup::create($html),
      '#attached' => [
        'library' => ['citizen_service_record/admin'],
      ],
    ];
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
      if ($this->getString($document, 'fileId') === '' || $this->getString($document, 'fileName') === '' || $this->getString($document, 'category') === '') {
        $errors['supportingDocuments.' . $index] = 'Upload a document and choose a category, or remove this row.';
      }
    }

    return $errors;
  }

  private function createDocumentMedia(int $fileId, string $filename): ?string {
    if (!$this->entityTypeManager->hasDefinition('media')) {
      return NULL;
    }

    try {
      $storage = $this->entityTypeManager->getStorage('media');
      $media = $storage->create([
        'bundle' => 'document',
        'name' => $filename,
        'field_media_document' => [
          'target_id' => $fileId,
        ],
        'status' => 1,
      ]);
      $media->save();

      return (string) $media->id();
    }
    catch (\Throwable) {
      return NULL;
    }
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

    return is_scalar($value) ? trim((string) $value) : '';
  }

}
