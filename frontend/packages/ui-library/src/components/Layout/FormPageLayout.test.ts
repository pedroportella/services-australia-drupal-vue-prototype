import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import FormPageLayout from './FormPageLayout.vue';

describe('FormPageLayout', () => {
  it('renders progress, content and action slots in the page layout', () => {
    const root = document.createElement('div');

    createApp({
      components: { FormPageLayout },
      template: `
        <FormPageLayout
          title="Create service record"
          context-label="Applicant details"
          lead="Lead text"
          required-text="All fields are required unless marked optional."
        >
          <template #progress><nav aria-label="Progress">Progress content</nav></template>
          <p>Form content</p>
          <template #actions><button type="button">Continue</button></template>
        </FormPageLayout>
      `,
    }).mount(root);

    expect(root.querySelector('.se-form-page-layout__progress')?.textContent).toContain('Progress content');
    expect(root.querySelector('h1')?.textContent).toBe('Create service record');
    expect(root.querySelector('.se-form-page-layout__context')?.textContent).toBe('Applicant details');
    expect(root.querySelector('.se-form-page-layout__required')?.textContent).toBe(
      'All fields are required unless marked optional.',
    );
    expect(root.querySelector('.se-form-page-layout__actions button')?.textContent).toBe('Continue');
  });
});
