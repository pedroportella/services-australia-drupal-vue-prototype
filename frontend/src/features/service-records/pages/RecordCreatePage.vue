<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import FormField from '@/features/service-records/components/FormField.vue';
import RecordReview from '@/features/service-records/components/RecordReview.vue';
import WizardStepNav from '@/features/service-records/components/WizardStepNav.vue';
import { validateServiceRecordDraft } from '@/features/service-records/validation/serviceRecordValidation';
import { useServiceRecordStore } from '@/stores/serviceRecordStore';

const router = useRouter();
const store = useServiceRecordStore();

const steps = ['Applicant details', 'Contact details', 'Related parties', 'Supporting documents', 'Review and submit'];
const currentStep = ref(0);
const attemptedSubmit = ref(false);
const validation = computed(() => validateServiceRecordDraft(store.draft));

function nextStep() {
  if (currentStep.value < steps.length - 1) {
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

function addSupportingDocument() {
  store.draft.supportingDocuments.push({ fileName: '', category: '', notes: '' });
}

function removeSupportingDocument(index: number) {
  store.draft.supportingDocuments.splice(index, 1);
}

async function submitRecord() {
  attemptedSubmit.value = true;

  if (!validation.value.valid) {
    return;
  }

  const record = await store.submitDraft();
  await router.push(`/records/${record.id}`);
}
</script>

<template>
  <section class="page-section">
    <p class="eyebrow">Phase 2 vertical slice</p>
    <h1>Create service record</h1>
    <p>Complete the wizard, review the payload, then submit the record to the Drupal API.</p>

    <WizardStepNav :steps="steps" :current-step="currentStep" />

    <form class="wizard-form" @submit.prevent="submitRecord">
      <fieldset v-if="currentStep === 0">
        <legend>Applicant details</legend>
        <FormField
          id="applicant-first-name"
          v-model="store.draft.applicant.firstName"
          label="First name"
          required
          :error="attemptedSubmit ? validation.errors['applicant.firstName'] : undefined"
        />
        <FormField
          id="applicant-last-name"
          v-model="store.draft.applicant.lastName"
          label="Last name"
          required
          :error="attemptedSubmit ? validation.errors['applicant.lastName'] : undefined"
        />
        <FormField
          id="applicant-date-of-birth"
          v-model="store.draft.applicant.dateOfBirth"
          label="Date of birth"
          required
          :error="attemptedSubmit ? validation.errors['applicant.dateOfBirth'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 1">
        <legend>Contact details</legend>
        <FormField
          id="contact-email"
          v-model="store.draft.contact.email"
          label="Email"
          required
          :error="attemptedSubmit ? validation.errors['contact.email'] : undefined"
        />
        <FormField
          id="contact-phone"
          v-model="store.draft.contact.phone"
          label="Phone"
          required
          :error="attemptedSubmit ? validation.errors['contact.phone'] : undefined"
        />
        <FormField
          id="contact-residential-address"
          v-model="store.draft.contact.residentialAddress"
          label="Residential address"
          required
          :error="attemptedSubmit ? validation.errors['contact.residentialAddress'] : undefined"
        />
      </fieldset>

      <fieldset v-else-if="currentStep === 2">
        <legend>Related parties / dependants</legend>
        <p>Add dependants, nominees or other related parties where relevant.</p>
        <div v-for="(party, index) in store.draft.relatedParties" :key="index" class="repeatable-card">
          <FormField :id="`party-relationship-${index}`" v-model="party.relationship" label="Relationship" />
          <FormField :id="`party-first-name-${index}`" v-model="party.firstName" label="First name" />
          <FormField :id="`party-last-name-${index}`" v-model="party.lastName" label="Last name" />
          <p v-if="attemptedSubmit && validation.errors[`relatedParties.${index}`]" class="field-error">
            {{ validation.errors[`relatedParties.${index}`] }}
          </p>
          <button class="button button--secondary" type="button" @click="removeRelatedParty(index)">Remove related party</button>
        </div>
        <button class="button button--secondary" type="button" @click="addRelatedParty">Add related party</button>
      </fieldset>

      <fieldset v-else-if="currentStep === 3">
        <legend>Supporting documents</legend>
        <p>This Phase 2 slice captures document metadata. File upload handling will be added in the next iteration.</p>
        <div v-for="(document, index) in store.draft.supportingDocuments" :key="index" class="repeatable-card">
          <FormField :id="`document-file-name-${index}`" v-model="document.fileName" label="Document name" />
          <FormField :id="`document-category-${index}`" v-model="document.category" label="Category" />
          <FormField :id="`document-notes-${index}`" v-model="document.notes" label="Notes" />
          <p v-if="attemptedSubmit && validation.errors[`supportingDocuments.${index}`]" class="field-error">
            {{ validation.errors[`supportingDocuments.${index}`] }}
          </p>
          <button class="button button--secondary" type="button" @click="removeSupportingDocument(index)">Remove document</button>
        </div>
        <button class="button button--secondary" type="button" @click="addSupportingDocument">Add document metadata</button>
      </fieldset>

      <section v-else class="review-section" aria-labelledby="review-heading">
        <h2 id="review-heading">Review and submit</h2>
        <p>Confirm the details before submitting to the backend API.</p>
        <p v-if="attemptedSubmit && !validation.valid" class="alert" role="alert">Fix validation errors before submitting.</p>
        <RecordReview :draft="store.draft" />
      </section>

      <p v-if="store.error" class="alert" role="alert">{{ store.error }}</p>

      <div class="wizard-actions">
        <button class="button button--secondary" type="button" :disabled="currentStep === 0" @click="previousStep">Back</button>
        <button v-if="currentStep < steps.length - 1" class="button" type="button" @click="nextStep">Next</button>
        <button v-else class="button" type="submit" :disabled="store.submitting">
          {{ store.submitting ? 'Submitting...' : 'Submit record' }}
        </button>
      </div>
    </form>
  </section>
</template>
