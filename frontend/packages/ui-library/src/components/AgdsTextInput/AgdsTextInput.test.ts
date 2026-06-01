import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTextInput from './AgdsTextInput.vue';

const textInputValue = ref('');

const TextInputUpdateFixture = {
  components: { AgdsTextInput },
  setup: () => ({ value: textInputValue }),
  template: '<AgdsTextInput id="name" v-model="value" label="Name" />',
};

const TextInputInvalidFixture = {
  components: { AgdsTextInput },
  template: '<AgdsTextInput id="name" model-value="" label="Name" required error="Enter a name." />',
};

describe('AgdsTextInput', () => {
  it('emits model updates from user input', async () => {
    const root = document.createElement('div');
    textInputValue.value = '';

    const app = createApp(TextInputUpdateFixture);
    app.mount(root);

    const input = root.querySelector('input');
    expect(input).not.toBeNull();

    input!.value = 'Marta';
    input!.dispatchEvent(new Event('input'));
    await nextTick();

    expect(textInputValue.value).toBe('Marta');
  });

  it('renders AgDS field semantics for required and invalid states', () => {
    const root = document.createElement('div');

    createApp(TextInputInvalidFixture).mount(root);

    const field = root.querySelector('.se-field');
    const input = root.querySelector('input');

    expect(field?.getAttribute('data-field-container')).toBe('');
    expect(field?.classList.contains('se-field--invalid')).toBe(true);
    expect(input?.getAttribute('aria-required')).toBe('true');
    expect(input?.getAttribute('aria-invalid')).toBe('true');
    expect(root.querySelector('.se-field__error')?.textContent).toBe('Enter a name.');
  });
});
