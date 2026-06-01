<?php
// backend/web/modules/custom/citizen_service_record/src/Controller/ServiceRecordController.php

namespace Drupal\citizen_service_record\Controller;

use Drupal\citizen_service_record\Service\ServiceRecordRepository;
use Drupal\citizen_service_record\Service\ServiceRecordApiResponseFactory;
use Drupal\citizen_service_record\Service\ServiceRecordBatchStatusRequest;
use Drupal\citizen_service_record\Service\ServiceRecordConstants;
use Drupal\citizen_service_record\Service\ServiceRecordListQuery;
use Drupal\citizen_service_record\Service\ServiceRecordStatusTransitionValidator;
use Drupal\citizen_service_record\Service\ServiceRecordSubmissionService;
use Drupal\citizen_service_record\Service\SupportingDocumentUploadService;
use Drupal\Core\DependencyInjection\ContainerInjectionInterface;
use Drupal\Core\Render\Markup;
use Symfony\Component\DependencyInjection\ContainerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

final class ServiceRecordController implements ContainerInjectionInterface {

  public function __construct(
    private readonly ServiceRecordRepository $repository,
    private readonly ServiceRecordApiResponseFactory $responseFactory,
    private readonly ServiceRecordSubmissionService $submissionService,
    private readonly ServiceRecordStatusTransitionValidator $statusTransitionValidator,
    private readonly SupportingDocumentUploadService $documentUploadService,
  ) {}

  public static function create(ContainerInterface $container): self {
    return new self(
      $container->get('citizen_service_record.service_record_repository'),
      $container->get('citizen_service_record.api_response_factory'),
      $container->get('citizen_service_record.service_record_submission'),
      $container->get('citizen_service_record.status_transition_validator'),
      $container->get('citizen_service_record.supporting_document_upload'),
    );
  }

  public function list(?Request $request = NULL): JsonResponse {
    $request ??= Request::create('/api/service-records');
    $query = ServiceRecordListQuery::fromRequest($request);

    if (!$query->isValid()) {
      return $this->responseFactory->error('Invalid service record list query.', 400, $request, [
        'errors' => $query->errors,
      ]);
    }

    return $this->responseFactory->success($this->repository->findList($query), 200, $request);
  }

  public function view(string $id, ?Request $request = NULL): JsonResponse {
    $record = $this->repository->findById($id);

    if ($record === NULL) {
      return $this->responseFactory->error('Record not found.', 404, $request);
    }

    return $this->responseFactory->success($record, 200, $request);
  }

  public function delete(string $id, ?Request $request = NULL): JsonResponse {
    if (!$this->repository->deleteById($id)) {
      return $this->responseFactory->error('Record not found.', 404, $request);
    }

    return $this->responseFactory->success(['deleted' => TRUE], 200, $request);
  }

  public function store(Request $request): JsonResponse {
    $payload = json_decode($request->getContent(), TRUE);

    if (!is_array($payload)) {
      return $this->responseFactory->error('Invalid JSON payload.', 400, $request);
    }

    $result = $this->submissionService->create($payload);

    if (isset($result['errors'])) {
      return $this->responseFactory->validationError($result['errors'], $request);
    }

    return $this->responseFactory->success($result['record'] ?? [], 201, $request);
  }

  public function uploadDocument(Request $request): JsonResponse {
    $result = $this->documentUploadService->upload($request->files->get('file'));

    if ($result['status'] >= 400) {
      return $this->responseFactory->error((string) ($result['payload']['message'] ?? 'Unable to upload supporting document.'), $result['status'], $request);
    }

    return $this->responseFactory->success($result['payload'], $result['status'], $request);
  }

  public function batchStatus(Request $request): JsonResponse {
    $payload = json_decode($request->getContent(), TRUE);

    if (!is_array($payload)) {
      return $this->responseFactory->error('Invalid JSON payload.', 400, $request);
    }

    $batchRequest = ServiceRecordBatchStatusRequest::fromPayload($payload);

    if (!$batchRequest->isValid()) {
      return $this->responseFactory->error('Invalid batch status payload.', 400, $request, [
        'errors' => $batchRequest->errors,
      ]);
    }

    $transitionResult = $this->statusTransitionValidator->validate($batchRequest);
    $updatedRecords = $this->repository->updateStatusByIds($transitionResult['recordIds'], $batchRequest->status);

    return $this->responseFactory->success([
      'updatedRecords' => $updatedRecords,
      'errors' => $transitionResult['errors'],
      'meta' => $this->repository->findList(ServiceRecordListQuery::fromRequest(Request::create('/api/service-records')))['meta'],
    ], 200, $request);
  }

  public function adminList(Request $request): array {
    $allRecords = $this->repository->findAllForAdmin();
    $search = trim((string) $request->query->get('search', ''));
    $status = trim((string) $request->query->get('status', ''));
    $records = $this->filterAdminRecords($allRecords, $search, $status);
    $documentCount = 0;
    $submittedCount = 0;
    $relatedPartyCount = 0;
    $rows = '';

    usort($records, static function (array $left, array $right): int {
      return strcmp((string) ($right['submittedAt'] ?? ''), (string) ($left['submittedAt'] ?? ''));
    });

    foreach ($records as $record) {
      $documents = $this->getList($record, 'supportingDocuments');
      $relatedParties = $this->getList($record, 'relatedParties');
      $documentCount += count($documents);
      $relatedPartyCount += count($relatedParties);

      if (($record['status'] ?? '') === ServiceRecordConstants::STATUS_SUBMITTED) {
        $submittedCount++;
      }

      $id = $this->getString($record, 'id');
      $viewUrl = '/admin/citizen-service-records/' . rawurlencode($id);
      $fileSummary = count($documents) === 1 ? '1 file' : count($documents) . ' files';
      $relatedPartySummary = count($relatedParties) === 1 ? '1 party' : count($relatedParties) . ' parties';
      $statusValue = (string) ($record['status'] ?? ServiceRecordConstants::STATUS_SUBMITTED);

      $rows .= '<tr>';
      $rows .= '<td><a class="csr-admin-reference" href="' . $this->escape($viewUrl) . '">' . $this->escape((string) ($record['referenceNumber'] ?? '')) . '</a></td>';
      $rows .= '<td>' . $this->escape((string) ($record['applicantName'] ?? 'Unknown applicant')) . '</td>';
      $rows .= '<td>' . $this->renderStatusBadge($statusValue) . '</td>';
      $rows .= '<td>' . $this->escape($this->formatDate((string) ($record['submittedAt'] ?? ''))) . '</td>';
      $rows .= '<td>' . $this->escape($fileSummary) . '</td>';
      $rows .= '<td>' . $this->escape($relatedPartySummary) . '</td>';
      $rows .= '<td><a class="button csr-admin-action-button" href="' . $this->escape($viewUrl) . '">View application</a></td>';
      $rows .= '</tr>';
    }

    if ($rows === '') {
      $rows = '<tr><td colspan="7">No applications match the current review filters.</td></tr>';
    }

    $html = '<div class="csr-admin-hero">';
    $html .= '<p class="csr-admin-kicker">Administration</p>';
    $html .= '<h1>Citizen service applications</h1>';
    $html .= '<p>Review prototype applications, applicant details and files uploaded from the Vue frontend.</p>';
    $html .= '</div>';
    $html .= '<div class="csr-admin-summary">';
    $html .= '<div class="csr-admin-stat"><span>Applications</span><strong>' . count($records) . '</strong><small>Showing ' . count($records) . ' of ' . count($allRecords) . '</small></div>';
    $html .= '<div class="csr-admin-stat"><span>Submitted</span><strong>' . $submittedCount . '</strong></div>';
    $html .= '<div class="csr-admin-stat"><span>Uploaded files</span><strong>' . $documentCount . '</strong></div>';
    $html .= '<div class="csr-admin-stat"><span>Related parties</span><strong>' . $relatedPartyCount . '</strong></div>';
    $html .= '</div>';
    $html .= $this->renderAdminFilters($search, $status);
    $html .= '<div class="csr-admin-panel">';
    $html .= '<h2>Application register</h2>';
    $html .= '<div class="csr-admin-table-wrap"><table><thead><tr><th>Reference</th><th>Applicant</th><th>Status</th><th>Submitted</th><th>Files</th><th>Related parties</th><th>Action</th></tr></thead><tbody>' . $rows . '</tbody></table></div>';
    $html .= '</div>';

    return $this->adminMarkup($html);
  }

  public function adminView(string $id): array {
    $record = $this->repository->findById($id);

    if ($record === NULL) {
      $html = '<div class="csr-admin-hero"><h1>Application not found</h1><p>The requested application could not be found.</p></div>';
      $html .= '<p><a class="button" href="/admin/citizen-service-records">Back to applications</a></p>';

      return $this->adminMarkup($html);
    }

    $documents = $this->getList($record, 'supportingDocuments');
    $applicant = $this->getArray($record, 'applicant');
    $contact = $this->getArray($record, 'contact');
    $relatedParties = $this->getList($record, 'relatedParties');
    $statusValue = (string) ($record['status'] ?? ServiceRecordConstants::STATUS_SUBMITTED);

    $html = '<p><a class="csr-admin-back-link" href="/admin/citizen-service-records">Back to applications</a></p>';
    $html .= '<div class="csr-admin-hero">';
    $html .= '<p class="csr-admin-kicker">Application</p>';
    $html .= '<h1>' . $this->escape((string) ($record['referenceNumber'] ?? 'Citizen service application')) . '</h1>';
    $html .= '<p>' . $this->escape((string) ($record['applicantName'] ?? 'Unknown applicant')) . ' &middot; ' . $this->statusLabel($statusValue) . '</p>';
    $html .= '</div>';

    $html .= '<div class="csr-admin-detail-grid">';
    $html .= $this->renderDefinitionPanel('Application details', [
      'Reference' => (string) ($record['referenceNumber'] ?? ''),
      'Status' => $this->statusLabel($statusValue),
      'Submitted' => $this->formatDate((string) ($record['submittedAt'] ?? '')),
      'Record ID' => (string) ($record['id'] ?? ''),
    ]);
    $html .= $this->renderDefinitionPanel('Review summary', [
      'Uploaded files' => (string) count($documents),
      'Related parties' => (string) count($relatedParties),
      'Contact email' => $this->getString($contact, 'email'),
      'Contact phone' => $this->getString($contact, 'phone'),
    ]);
    $html .= $this->renderDefinitionPanel('Applicant', [
      'First name' => $this->getString($applicant, 'firstName'),
      'Last name' => $this->getString($applicant, 'lastName'),
      'Date of birth' => $this->getString($applicant, 'dateOfBirth'),
    ]);
    $html .= $this->renderDefinitionPanel('Contact', [
      'Email' => $this->getString($contact, 'email'),
      'Phone' => $this->getString($contact, 'phone'),
      'Residential address' => $this->getString($contact, 'residentialAddress'),
    ]);
    $html .= '</div>';

    $html .= '<div class="csr-admin-panel">';
    $html .= '<h2>Prototype review lifecycle</h2>';
    $html .= '<p class="csr-admin-muted">The prototype can persist the first review transition from Submitted to Under review. Later case-management states show intended workflow boundaries for future expansion.</p>';
    $html .= $this->renderStatusLifecycle($statusValue);
    $html .= '</div>';

    $html .= '<div class="csr-admin-panel">';
    $html .= '<h2>Uploaded files</h2>';
    $html .= $this->renderDocumentsTable($documents);
    $html .= '</div>';

    $html .= '<div class="csr-admin-panel">';
    $html .= '<h2>Related parties</h2>';
    $html .= $this->renderRelatedPartiesTable($relatedParties);
    $html .= '</div>';

    return $this->adminMarkup($html);
  }

  private function adminMarkup(string $html): array {
    return [
      '#markup' => Markup::create($html),
      '#attached' => [
        'library' => ['citizen_service_record/admin'],
      ],
    ];
  }

  /**
   * @param array<int, array<string, mixed>> $records
   *
   * @return array<int, array<string, mixed>>
   */
  private function filterAdminRecords(array $records, string $search, string $status): array {
    $normalisedSearch = strtolower($search);
    $normalisedStatus = strtoupper($status);

    return array_values(array_filter($records, function (array $record) use ($normalisedSearch, $normalisedStatus): bool {
      if ($normalisedStatus !== '' && ($record['status'] ?? ServiceRecordConstants::STATUS_SUBMITTED) !== $normalisedStatus) {
        return FALSE;
      }

      if ($normalisedSearch === '') {
        return TRUE;
      }

      $contact = $this->getArray($record, 'contact');
      $haystack = strtolower(implode(' ', [
        (string) ($record['referenceNumber'] ?? ''),
        (string) ($record['applicantName'] ?? ''),
        (string) ($record['id'] ?? ''),
        $this->getString($contact, 'email'),
      ]));

      return str_contains($haystack, $normalisedSearch);
    }));
  }

  private function renderAdminFilters(string $search, string $status): string {
    $html = '<form class="csr-admin-filters" method="get" action="/admin/citizen-service-records">';
    $html .= '<div><label for="csr-admin-search">Search applications</label><input id="csr-admin-search" name="search" type="search" value="' . $this->escape($search) . '" placeholder="Reference, applicant, email or ID"></div>';
    $html .= '<div><label for="csr-admin-status">Status</label><select id="csr-admin-status" name="status">';
    $html .= '<option value="">All statuses</option>';

    foreach (ServiceRecordConstants::STATUS_LABELS as $value => $label) {
      $selected = $status === $value ? ' selected' : '';
      $html .= '<option value="' . $this->escape($value) . '"' . $selected . '>' . $this->escape($label) . '</option>';
    }

    $html .= '</select></div>';
    $html .= '<div class="csr-admin-filter-actions"><button class="button" type="submit">Apply filters</button><a class="button csr-admin-button-secondary" href="/admin/citizen-service-records">Reset</a></div>';
    $html .= '</form>';

    return $html;
  }

  private function renderStatusBadge(string $status): string {
    return '<span class="csr-admin-status csr-admin-status--' . $this->escape(strtolower(str_replace('_', '-', $status))) . '">' . $this->escape($this->statusLabel($status)) . '</span>';
  }

  private function renderStatusLifecycle(string $currentStatus): string {
    $html = '<ol class="csr-admin-lifecycle">';

    foreach (ServiceRecordConstants::STATUS_LABELS as $status => $label) {
      $currentClass = $status === $currentStatus ? ' csr-admin-lifecycle__item--current' : '';
      $html .= '<li class="csr-admin-lifecycle__item' . $currentClass . '"><span>' . $this->escape($label) . '</span></li>';
    }

    return $html . '</ol>';
  }

  private function statusLabel(string $status): string {
    return ServiceRecordConstants::STATUS_LABELS[$status] ?? $status;
  }

  /**
   * @param array<int, array<string, mixed>> $documents
   */
  private function renderDocumentsTable(array $documents): string {
    if ($documents === []) {
      return '<p class="csr-admin-muted">No files were uploaded with this application.</p>';
    }

    $rows = '';

    foreach ($documents as $document) {
      $fileName = $this->getString($document, 'fileName');
      $url = $this->getString($document, 'url');
      $fileLink = $url !== ''
        ? '<a href="' . $this->escape($url) . '" target="_blank" rel="noopener noreferrer">' . $this->escape($fileName) . '</a>'
        : $this->escape($fileName);

      $rows .= '<tr>';
      $rows .= '<td>' . $fileLink . '</td>';
      $rows .= '<td>' . $this->escape($this->getString($document, 'category')) . '</td>';
      $rows .= '<td>' . $this->escape($this->formatFileSize($document['fileSize'] ?? NULL)) . '</td>';
      $rows .= '<td>' . $this->escape($this->getString($document, 'fileType')) . '</td>';
      $rows .= '<td>' . $this->escape($this->formatDate($this->getString($document, 'uploadedAt'))) . '</td>';
      $rows .= '</tr>';
    }

    return '<div class="csr-admin-table-wrap"><table><thead><tr><th>File</th><th>Category</th><th>Size</th><th>Type</th><th>Uploaded</th></tr></thead><tbody>' . $rows . '</tbody></table></div>';
  }

  /**
   * @param array<int, array<string, mixed>> $relatedParties
   */
  private function renderRelatedPartiesTable(array $relatedParties): string {
    if ($relatedParties === []) {
      return '<p class="csr-admin-muted">No related parties were supplied.</p>';
    }

    $rows = '';

    foreach ($relatedParties as $party) {
      $rows .= '<tr>';
      $rows .= '<td>' . $this->escape($this->getString($party, 'relationship')) . '</td>';
      $rows .= '<td>' . $this->escape(trim($this->getString($party, 'firstName') . ' ' . $this->getString($party, 'lastName'))) . '</td>';
      $rows .= '<td>' . $this->escape($this->getString($party, 'dateOfBirth')) . '</td>';
      $rows .= '</tr>';
    }

    return '<div class="csr-admin-table-wrap"><table><thead><tr><th>Relationship</th><th>Name</th><th>Date of birth</th></tr></thead><tbody>' . $rows . '</tbody></table></div>';
  }

  /**
   * @param array<string, string> $items
   */
  private function renderDefinitionPanel(string $title, array $items): string {
    $html = '<section class="csr-admin-panel"><h2>' . $this->escape($title) . '</h2><dl class="csr-admin-definition-list">';

    foreach ($items as $label => $value) {
      $html .= '<div><dt>' . $this->escape($label) . '</dt><dd>' . $this->escape($value !== '' ? $value : 'Not provided') . '</dd></div>';
    }

    return $html . '</dl></section>';
  }

  private function formatDate(string $value): string {
    if ($value === '') {
      return 'Not available';
    }

    $timestamp = strtotime($value);

    return $timestamp === FALSE ? $value : date('d M Y, g:ia', $timestamp);
  }

  private function formatFileSize(mixed $value): string {
    if (!is_numeric($value)) {
      return 'Not available';
    }

    $bytes = (float) $value;

    if ($bytes >= 1024 * 1024) {
      return number_format($bytes / 1024 / 1024, 1) . ' MB';
    }

    if ($bytes >= 1024) {
      return number_format($bytes / 1024, 1) . ' KB';
    }

    return number_format($bytes) . ' bytes';
  }

  private function escape(string $value): string {
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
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
