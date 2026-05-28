import { createApp } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsProgressNav from './AgdsProgressNav.vue';

describe('AgdsProgressNav', () => {
  it('marks complete and active steps', () => {
    const root = document.createElement('div');

    createApp(AgdsProgressNav, {
      steps: ['Applicant', 'Contact', 'Review'],
      currentStep: 1,
      label: 'Progress',
    }).mount(root);

    expect(root.querySelectorAll('.se-progress-nav__item--complete')).toHaveLength(1);
    expect(root.querySelectorAll('.se-progress-nav__item--active')).toHaveLength(1);
  });
});
