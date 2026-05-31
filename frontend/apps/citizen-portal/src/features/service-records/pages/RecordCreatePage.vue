<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import {
  AgdsAlert,
  AgdsButton,
  AgdsPanel,
  AgdsProgressIndicator,
  AgdsTextInput,
  FormPageLayout,
} from '@se/ui-library';
import type { AgdsProgressIndicatorItem, AgdsProgressIndicatorStatus } from '@se/ui-library';
import { SERVICE_RECORD_WIZARD_STEP_LABELS } from '@se/utils';
import {
  serviceRecordWizardSteps,
  validateServiceRecordDraft,
  validateServiceRecordStep,
} from '@se/services';
import RecordReview from '@/features/service-records/components/RecordReview.vue';
import SupportingDocumentsUpload from '@/features/service-records/components/SupportingDocumentsUpload.vue';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const router = useRouter();
const store = useServiceRecordStore();

const currentStep = ref(0);
const attemptedSubmit = ref(false);
const attemptedSteps = ref<number[]>([]);
const validation = computed(() => validateServiceRecordDraft(store.draft));
const currentStepValidation = computed(() => validateServiceRecordStep(store.draft, serviceRecordWizardSteps[currentStep.value]));
const displayErrors = computed(() => ({
  ...validation.value.errors,
  ...store.fieldErrors,
}));
const currentStepLabel = computed(() => SERVICE_RECORD_WIZARD_STEP_LABELS[currentStep.value]);
const stepDescriptions = [
  'Your applicant details must match the identity documents for this service record.',
  'Your contact details must be current so we can contact you about this service record.',
  'Add dependants, nominees or other related parties where relevant.',
  'Upload the documents needed to support this service record.',
  'Confirm the details before submitting to the backend API.',
];
const currentStepDescription = computed(() => stepDescriptions[currentStep.value]);
const requiredText = computed(() =>
  currentStep.value < SERVICE_RECORD_WIZARD_STEP_LABELS.length - 1
    ? 'All fields are required unless marked optional.'
    : undefined,
);
const validationSummaryItems = computed(() => {
  if (!hasAttemptedStep(currentStep.value)) {
    return [];
  }

  return Object.entries(displayErrors.value)
    .filter(([key]) => isErrorForCurrentStep(key))
    .map(([key, message]) => ({
      key,
      message,
      targetId: getErrorTargetId(key),
    }));
});
const progressItems = computed<AgdsProgressIndicatorItem[]>(() =>
  SERVICE_RECORD_WIZARD_STEP_LABELS.map((label, index) => ({
    label,
    status: getProgressStatus(index),
  })),
);

onMounted(() => {
  store.restoreDraft();
});

watch(
  () => store.draft,
  () => store.persistDraft(),
  { deep: true },
);

function hasAttemptedStep(step: number) {
  return attemptedSubmit.value || attemptedSteps.value.includes(step);
}

function markCurrentStepAttempted() {
  if (!attemptedSteps.value.includes(currentStep.value)) {
    attemptedSteps.value.push(currentStep.value);
  }
}

function nextStep() {
  markCurrentStepAttempted();

  if (!currentStepValidation.value.valid) {
    return;
  }

  if (currentStep.value < SERVICE_RECORD_WIZARD_STEP_LABELS.length - 1) {
    currentStep.value += 1;
  }
}

function previousStep() {
  if (currentStep.value > 0) {
    currentStep.value -= 1;
  }
}

async function exitWizard() {
  await router.push('/');
}

function goToStep(item: AgdsProgressIndicatorItem) {
  const targetStep = SERVICE_RECORD_WIZARD_STEP_LABELS.indexOf(item.label);

  if (targetStep >= 0) {
    currentStep.value = targetStep;
  }
}

function getProgressStatus(step: number): AgdsProgressIndicatorStatus {
  const stepValidation = validateServiceRecordStep(store.draft, serviceRecordWizardSteps[step]);

  if (hasAttemptedStep(step) && !stepValidation.valid) {
    return 'error';
  }

  if (step < currentStep.value && stepValidation.valid) {
    return 'done';
  }

  if (step === currentStep.value) {
    return 'started';
  }

  if (serviceRecordWizardSteps[step] === 'review' && !validation.value.valid) {
    return 'blocked';
  }

  return 'todo';
}

function isErrorForCurrentStep(key: string) {
  const currentStepKey = serviceRecordWizardSteps[currentStep.value];

  if (currentStepKey === 'applicant') {
    return key.startsWith('applicant.');
  }

  if (currentStepKey === 'contact') {
    return key.startsWith('contact.');
  }

  if (currentStepKey === 'relatedParties') {
    return key.startsWith('relatedParties');
  }

  if (currentStepKey === 'supportingDocuments') {
    return key.startsWith('supportingDocuments');
  }

  return true;
}

function getErrorTargetId(key: string) {
  const relatedPartyMatch = key.match(/^relatedParties\.(\d+)/);
  const documentMatch = key.match(/^supportingDocuments\.(\d+)\.(fileName|category)/);

  const fieldTargets: Record<string, string> = {
    'applicant.firstName': 'applicant-first-name',
    'applicant.lastName': 'applicant-last-name',
    'applicant.dateOfBirth': 'applicant-date-of-birth',
    'contact.email': 'contact-email',
    'contact.phone': 'contact-phone',
    'contact.residentialAddress': 'contact-residential-address',
    supportingDocuments: 'supporting-documents-section',
  };

  if (relatedPartyMatch) {
    return `party-relationship-${relatedPartyMatch[1]}`;
  }

  if (documentMatch) {
    const [, index, field] = documentMatch;

    return field === 'category' ? `document-category-${index}` : `document-file-${index}`;
  }

  return fieldTargets[key] ?? 'create-record-validation-summary';
}

function addRelatedParty() {
  store.draft.relatedParties.push({ relationship: '', firstName: '', lastName: '' });
}

function removeRelatedParty(index: number) {
  store.draft.relatedParties.splice(index, 1);
}

async function submitRecord() {
  if (store.submitting) {
    return;
  }

  attemptedSubmit.value = true;
  store.clearFieldErrors();

  if (!validation.value.valid) {
    return;
  }

  try {
    const record = await store.submitDraft();
    await router.push(`/records/${record.id}`);
  } catch {
    // Store state owns the user-facing error so the draft remains recoverable.
  }
}
</script>

<template>
  <form class="wizard-form" @submit.prevent="submitRecord">
    <FormPageLayout
      title="Create service record"
      :context-label="currentStepLabel"
      :lead="currentStepDescription"
      :required-text="requiredText"
    >
      <template #progress>
        <AgdsProgressIndicator
          :items="progressItems"
          :active-path="currentStepLabel"
          label="Create service record progress"
          @item-click="goToStep"
        />
      </template>

      <template v-if="currentStep > 0" #back>
        <a class="wizard-back-link" href="#" @click.prevent="previousStep">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span>Back</span>
        </a>
      </template>

      <AgdsAlert
        v-if="validationSummaryItems.length"
        id="create-record-validation-summary"
        tone="error"
        title="There is a problem"
      >
        <ul class="validation-summary">
          <li v-for="item in validationSummaryItems" :key="item.key">
            <a :href="`#${item.targetId}`">{{ item.message }}</a>
          </li>
        </ul>
      </AgdsAlert>

      <fieldset v-if="currentStep === 0" id="applicant-details-section">
        <legend>Applicant details</legend>
        <AgdsTextInput
          id="applicant-first-name"
          v-model="store.draft.applicant.firstName"
          label="First name"
          required
          max-width="xl"
          :error="hasAttemptedStep(0) ? displayErrors['applicant.firstName'] : undefined"
        />
        <AgdsTextInput
          id="applicant-last-name"
          v-model="store.draft.applicant.lastName"
          label="Last name"
          required
          max-width="xl"
          :error="hasAttemptedStep(0) ? displayErrors['applicant.lastName'] : undefined"
        />
        <AgdsTextInput
          id="applicant-date-of-birth"
          v-model="store.draft.applicant.dateOfBirth"
          label="Date of birth"
          type="date"
          required
          max-width="sm"
          :error="hasAttemptedStep(0) ? displayErrors['applicant.dateOfBirth'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 1" id="contact-details-section">
        <legend>Contact details</legend>
        <AgdsTextInput
          id="contact-email"
          v-model="store.draft.contact.email"
          label="Email"
          type="email"
          required
          max-width="xl"
          :error="hasAttemptedStep(1) ? displayErrors['contact.email'] : undefined"
        />
        <AgdsTextInput
          id="contact-phone"
          v-model="store.draft.contact.phone"
          label="Phone"
          type="tel"
          required
          max-width="lg"
          :error="hasAttemptedStep(1) ? displayErrors['contact.phone'] : undefined"
        />
        <AgdsTextInput
          id="contact-residential-address"
          v-model="store.draft.contact.residentialAddress"
          label="Residential address"
          required
          max-width="xl"
          :error="hasAttemptedStep(1) ? displayErrors['contact.residentialAddress'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 2" id="related-parties-section">
        <legend>Related parties / dependants</legend>
        <AgdsPanel v-for="(party, index) in store.draft.relatedParties" :key="index">
          <AgdsTextInput
            :id="`party-relationship-${index}`"
            v-model="party.relationship"
            label="Relationship"
            max-width="lg"
          />
          <AgdsTextInput
            :id="`party-first-name-${index}`"
            v-model="party.firstName"
            label="First name"
            max-width="xl"
          />
          <AgdsTextInput
            :id="`party-last-name-${index}`"
            v-model="party.lastName"
            label="Last name"
            max-width="xl"
          />
          <p v-if="hasAttemptedStep(2) && displayErrors[`relatedParties.${index}`]" class="field-error">
            {{ displayErrors[`relatedParties.${index}`] }}
          </p>
          <AgdsButton variant="secondary" type="button" @click="removeRelatedParty(index)">Remove related party</AgdsButton>
        </AgdsPanel>
        <AgdsButton variant="secondary" type="button" @click="addRelatedParty">Add related party</AgdsButton>
      </fieldset>

      <fieldset v-else-if="currentStep === 3" id="supporting-documents-section">
        <legend>Supporting documents</legend>
        <SupportingDocumentsUpload
          v-model:documents="store.draft.supportingDocuments"
          :errors="displayErrors"
          :show-errors="hasAttemptedStep(3)"
        />
      </fieldset>

      <section v-else class="review-section" aria-labelledby="review-heading">
        <h2 id="review-heading">Review and submit</h2>
        <AgdsAlert v-if="attemptedSubmit && !validation.valid" tone="error">
          <p>Fix validation errors before submitting.</p>
        </AgdsAlert>
        <RecordReview :draft="store.draft" />
      </section>

      <AgdsAlert v-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>

      <template #actions>
        <AgdsButton
          v-if="currentStep < SERVICE_RECORD_WIZARD_STEP_LABELS.length - 1"
          type="button"
          @click="nextStep"
        >
          Save and continue
        </AgdsButton>
        <AgdsButton
          v-else
          type="submit"
          :disabled="store.submitting"
        >
          {{ store.submitting ? 'Submitting...' : 'Submit record' }}
        </AgdsButton>
        <AgdsButton
          variant="secondary"
          type="button"
          @click="exitWizard"
        >
          Save and exit
        </AgdsButton>
        <AgdsButton
          variant="tertiary"
          type="button"
          @click="exitWizard"
        >
          Cancel
        </AgdsButton>
      </template>
    </FormPageLayout>
  </form>
</template>
