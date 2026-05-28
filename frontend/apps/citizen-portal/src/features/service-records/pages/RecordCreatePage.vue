<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { AgdsAlert, AgdsButton, AgdsTextInput } from '@se/ui-library';
import { SERVICE_RECORD_WIZARD_STEP_LABELS } from '@se/utils';
import RecordReview from '@/features/service-records/components/RecordReview.vue';
import SupportingDocumentsUpload from '@/features/service-records/components/SupportingDocumentsUpload.vue';
import WizardStepNav from '@/features/service-records/components/WizardStepNav.vue';
import {
  serviceRecordWizardSteps,
  validateServiceRecordDraft,
  validateServiceRecordStep,
} from '@/features/service-records/validation/serviceRecordValidation';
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
  <section class="page-section">
    <p class="eyebrow">Phase 3 frontend hardening</p>
    <h1>Create service record</h1>
    <p>Complete the wizard, review the payload, then submit the record to the Drupal API.</p>

    <WizardStepNav :steps="SERVICE_RECORD_WIZARD_STEP_LABELS" :current-step="currentStep" />

    <form class="wizard-form" @submit.prevent="submitRecord">
      <fieldset v-if="currentStep === 0">
        <legend>Applicant details</legend>
        <AgdsTextInput
          id="applicant-first-name"
          v-model="store.draft.applicant.firstName"
          label="First name"
          required
          :error="hasAttemptedStep(0) ? displayErrors['applicant.firstName'] : undefined"
        />
        <AgdsTextInput
          id="applicant-last-name"
          v-model="store.draft.applicant.lastName"
          label="Last name"
          required
          :error="hasAttemptedStep(0) ? displayErrors['applicant.lastName'] : undefined"
        />
        <AgdsTextInput
          id="applicant-date-of-birth"
          v-model="store.draft.applicant.dateOfBirth"
          label="Date of birth"
          type="date"
          required
          :error="hasAttemptedStep(0) ? displayErrors['applicant.dateOfBirth'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 1">
        <legend>Contact details</legend>
        <AgdsTextInput
          id="contact-email"
          v-model="store.draft.contact.email"
          label="Email"
          type="email"
          required
          :error="hasAttemptedStep(1) ? displayErrors['contact.email'] : undefined"
        />
        <AgdsTextInput
          id="contact-phone"
          v-model="store.draft.contact.phone"
          label="Phone"
          type="tel"
          required
          :error="hasAttemptedStep(1) ? displayErrors['contact.phone'] : undefined"
        />
        <AgdsTextInput
          id="contact-residential-address"
          v-model="store.draft.contact.residentialAddress"
          label="Residential address"
          required
          :error="hasAttemptedStep(1) ? displayErrors['contact.residentialAddress'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 2">
        <legend>Related parties / dependants</legend>
        <p>Add dependants, nominees or other related parties where relevant.</p>
        <div v-for="(party, index) in store.draft.relatedParties" :key="index" class="repeatable-card">
          <AgdsTextInput :id="`party-relationship-${index}`" v-model="party.relationship" label="Relationship" />
          <AgdsTextInput :id="`party-first-name-${index}`" v-model="party.firstName" label="First name" />
          <AgdsTextInput :id="`party-last-name-${index}`" v-model="party.lastName" label="Last name" />
          <p v-if="hasAttemptedStep(2) && displayErrors[`relatedParties.${index}`]" class="field-error">
            {{ displayErrors[`relatedParties.${index}`] }}
          </p>
          <AgdsButton variant="secondary" type="button" @click="removeRelatedParty(index)">Remove related party</AgdsButton>
        </div>
        <AgdsButton variant="secondary" type="button" @click="addRelatedParty">Add related party</AgdsButton>
      </fieldset>

      <fieldset v-else-if="currentStep === 3">
        <legend>Supporting documents</legend>
        <SupportingDocumentsUpload
          v-model:documents="store.draft.supportingDocuments"
          :errors="displayErrors"
          :show-errors="hasAttemptedStep(3)"
        />
      </fieldset>

      <section v-else class="review-section" aria-labelledby="review-heading">
        <h2 id="review-heading">Review and submit</h2>
        <p>Confirm the details before submitting to the backend API.</p>
        <AgdsAlert v-if="attemptedSubmit && !validation.valid" tone="error">
          <p>Fix validation errors before submitting.</p>
        </AgdsAlert>
        <RecordReview :draft="store.draft" />
      </section>

      <AgdsAlert v-if="store.error" tone="error">
        <p>{{ store.error }}</p>
      </AgdsAlert>

      <div class="wizard-actions">
        <AgdsButton
          variant="secondary"
          type="button"
          :disabled="currentStep === 0"
          @click="previousStep"
        >
          Back
        </AgdsButton>
        <AgdsButton
          v-if="currentStep < SERVICE_RECORD_WIZARD_STEP_LABELS.length - 1"
          type="button"
          @click="nextStep"
        >
          Next
        </AgdsButton>
        <AgdsButton
          v-else
          type="submit"
          :disabled="store.submitting"
        >
          {{ store.submitting ? 'Submitting...' : 'Submit record' }}
        </AgdsButton>
      </div>
    </form>
  </section>
</template>
