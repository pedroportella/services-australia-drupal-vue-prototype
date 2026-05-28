import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsReviewGrid from './AgdsReviewGrid.vue';

describe('AgdsReviewGrid', () => {
  it('renders review sections through the default slot', () => {
    const root = document.createElement('div');

    createApp({
      components: { AgdsReviewGrid },
      template: '<AgdsReviewGrid><section>Applicant</section></AgdsReviewGrid>',
    }).mount(root);

    expect(root.querySelector('.se-review-grid section')?.textContent).toBe('Applicant');
  });
});
