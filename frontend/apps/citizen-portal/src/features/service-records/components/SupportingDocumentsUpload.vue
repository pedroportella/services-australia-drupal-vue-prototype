<script setup lang="ts">
import { AgdsButton, AgdsEmptyState, AgdsFileInput, AgdsPanel, AgdsSelect, AgdsTextarea } from '@se/ui-library';
import {
  SUPPORTING_DOCUMENT_ACCEPT_ATTRIBUTE,
  SUPPORTING_DOCUMENT_CATEGORY_OPTIONS,
  SUPPORTING_DOCUMENT_HINT,
} from '@se/utils';
import { uploadSupportingDocument } from '@/services/serviceRecordsApi';
import type { SupportingDocument } from '@/features/service-records/types/serviceRecord';

const props = defineProps<{
  documents: SupportingDocument[];
  errors?: Record<string, string>;
  showErrors?: boolean;
}>();

const emit = defineEmits<{
  'update:documents': [documents: SupportingDocument[]];
}>();

function updateDocuments(documents: SupportingDocument[]) {
  emit('update:documents', documents);
}

function addDocument() {
  updateDocuments([
    ...props.documents,
    {
      fileName: '',
      category: '',
      notes: '',
      uploadProgress: 0,
      uploadStatus: 'idle',
    },
  ]);
}

function removeDocument(index: number) {
  updateDocuments(props.documents.filter((_, documentIndex) => documentIndex !== index));
}

function updateDocument(index: number, patch: Partial<SupportingDocument>) {
  updateDocuments(
    props.documents.map((document, documentIndex) =>
      documentIndex === index
        ? {
            ...document,
            ...patch,
          }
        : document,
    ),
  );
}

async function handleDocumentFileChange(event: Event, index: number) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  updateDocument(index, {
    fileId: undefined,
    mediaId: undefined,
    url: undefined,
    fileName: file.name,
    fileSize: file.size,
    fileType: file.type || 'application/octet-stream',
    uploadedAt: undefined,
    uploadError: undefined,
    uploadProgress: 0,
    uploadStatus: 'uploading',
  });

  try {
    const uploadedDocument = await uploadSupportingDocument(file, (progress) => {
      updateDocument(index, { uploadProgress: progress });
    });

    updateDocument(index, {
      ...uploadedDocument,
      uploadError: undefined,
      uploadProgress: 100,
      uploadStatus: 'uploaded',
    });
  } catch (error) {
    updateDocument(index, {
      uploadError: error instanceof Error ? error.message : 'Unable to upload supporting document.',
      uploadStatus: 'error',
    });
  }
}

function formatFileSize(size?: number) {
  if (!size) {
    return 'Size not available';
  }

  if (size < 1024 * 1024) {
    return `${Math.ceil(size / 1024)} KB`;
  }

  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<template>
  <div class="supporting-documents">
    <p>
      Upload supporting documents for the application. Files are stored before final submission so the review step can
      include document metadata.
    </p>

    <p v-if="showErrors && errors?.supportingDocuments" class="field-error">{{ errors.supportingDocuments }}</p>

    <AgdsEmptyState v-if="!documents.length">
      <p>No supporting documents have been added yet.</p>
    </AgdsEmptyState>

    <AgdsPanel v-for="(document, index) in documents" :key="index" class="supporting-document-card">
      <div>
        <AgdsFileInput
          :id="`document-file-${index}`"
          label="Document file"
          :accept="SUPPORTING_DOCUMENT_ACCEPT_ATTRIBUTE"
          :hint="SUPPORTING_DOCUMENT_HINT"
          required
          :error="showErrors ? errors?.[`supportingDocuments.${index}.fileName`] : undefined"
          @change="handleDocumentFileChange($event, index)"
        />
        <p v-if="document.fileName" class="helper-text">
          Selected: {{ document.fileName }} ({{ formatFileSize(document.fileSize) }})
        </p>
        <div
          v-if="document.uploadStatus === 'uploading'"
          class="upload-progress"
          role="status"
          aria-live="polite"
        >
          <progress :value="document.uploadProgress ?? 0" max="100" />
          <span>Uploading {{ document.uploadProgress ?? 0 }}%</span>
        </div>
        <p v-else-if="document.uploadStatus === 'uploaded'" class="upload-status upload-status--success">
          Uploaded<span v-if="document.fileId"> as file {{ document.fileId }}</span><span v-if="document.mediaId"> and media {{ document.mediaId }}</span>.
        </p>
        <p v-else-if="document.uploadStatus === 'error'" class="field-error" role="alert">
          {{ document.uploadError }}
        </p>
      </div>

      <AgdsSelect
        :id="`document-category-${index}`"
        label="Category"
        :model-value="document.category"
        :options="SUPPORTING_DOCUMENT_CATEGORY_OPTIONS"
        required
        :error="showErrors ? errors?.[`supportingDocuments.${index}.category`] : undefined"
        @update:model-value="updateDocument(index, { category: $event })"
      />

      <AgdsTextarea
        :id="`document-notes-${index}`"
        label="Notes"
        :model-value="document.notes ?? ''"
        :rows="3"
        @update:model-value="updateDocument(index, { notes: $event })"
      />

      <AgdsButton variant="secondary" type="button" @click="removeDocument(index)">Remove document</AgdsButton>
    </AgdsPanel>

    <AgdsButton variant="secondary" type="button" @click="addDocument">Add supporting document</AgdsButton>
  </div>
</template>
