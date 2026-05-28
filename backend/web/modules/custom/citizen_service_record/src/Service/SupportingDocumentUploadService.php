<?php

namespace Drupal\citizen_service_record\Service;

use Drupal\Core\Entity\EntityTypeManagerInterface;
use Drupal\Core\File\FileSystemInterface;
use Drupal\file\FileRepositoryInterface;
use Symfony\Component\HttpFoundation\File\UploadedFile;

final class SupportingDocumentUploadService {

  public function __construct(
    private readonly FileRepositoryInterface $fileRepository,
    private readonly FileSystemInterface $fileSystem,
    private readonly EntityTypeManagerInterface $entityTypeManager,
    private readonly SupportingDocumentPolicy $documentPolicy,
  ) {}

  /**
   * @return array{status: int, payload: array<string, mixed>}
   */
  public function upload(mixed $uploadedFile): array {
    if (!$uploadedFile instanceof UploadedFile) {
      return $this->failure('Choose a document to upload.', 422);
    }

    if (!$uploadedFile->isValid()) {
      return $this->failure('The document upload did not complete successfully.', 422);
    }

    $extension = strtolower((string) $uploadedFile->getClientOriginalExtension());
    $detectedMimeType = $this->documentPolicy->resolveMimeType($uploadedFile->getMimeType(), $uploadedFile->getClientMimeType());
    $policyErrors = $this->documentPolicy->validateFileMetadata($uploadedFile->getSize(), $extension, $detectedMimeType);

    if ($policyErrors !== []) {
      return $this->failure($policyErrors[0], 422);
    }

    $storageDirectory = ServiceRecordConstants::SUPPORTING_DOCUMENT_STORAGE_DIRECTORY;

    if (!$this->fileSystem->prepareDirectory($storageDirectory, FileSystemInterface::CREATE_DIRECTORY | FileSystemInterface::MODIFY_PERMISSIONS)) {
      return $this->failure('Unable to prepare the document storage directory.', 500);
    }

    $contents = file_get_contents($uploadedFile->getRealPath());

    if ($contents === FALSE) {
      return $this->failure('Unable to read the uploaded document.', 500);
    }

    $safeFilename = $this->documentPolicy->safeFilename($uploadedFile->getClientOriginalName(), $extension);
    $file = $this->fileRepository->writeData($contents, $storageDirectory . '/' . $safeFilename, FileSystemInterface::EXISTS_RENAME);
    $file->setPermanent();
    $file->save();

    return [
      'status' => 201,
      'payload' => [
        'fileId' => (string) $file->id(),
        'mediaId' => $this->createDocumentMedia((int) $file->id(), $safeFilename),
        'fileName' => $file->getFilename(),
        'fileSize' => (int) $file->getSize(),
        'fileType' => $file->getMimeType() ?: $detectedMimeType ?: 'application/octet-stream',
        'url' => $file->createFileUrl(FALSE),
        'uploadedAt' => date(DATE_ATOM),
      ],
    ];
  }

  /**
   * @return array{status: int, payload: array<string, mixed>}
   */
  private function failure(string $message, int $status): array {
    return [
      'status' => $status,
      'payload' => ['message' => $message],
    ];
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

}
