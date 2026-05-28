import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsSelect from './AgdsSelect.vue';

const selectValue = ref('');

const SelectUpdateFixture = {
  components: { AgdsSelect },
  setup: () => ({
    value: selectValue,
    options: [
      { value: '', label: 'Select one' },
      { value: 'identity', label: 'Identity document' },
    ],
  }),
  template: '<AgdsSelect id="category" v-model="value" label="Category" :options="options" />',
};

const SelectVisualFixture = {
  components: { AgdsSelect },
  setup: () => ({
    options: [
      { value: 'submitted', label: 'Submitted' },
      { value: 'completed', label: 'Completed', disabled: true },
    ],
  }),
  template: '<AgdsSelect id="status" model-value="" label="Status" placeholder="Select status" :options="options" />',
};

describe('AgdsSelect', () => {
  it('emits model updates from user selection', async () => {
    const root = document.createElement('div');
    selectValue.value = '';

    const app = createApp(SelectUpdateFixture);
    app.mount(root);

    const select = root.querySelector('select');
    expect(select).not.toBeNull();

    select!.value = 'identity';
    select!.dispatchEvent(new Event('change'));
    await nextTick();

    expect(selectValue.value).toBe('identity');
  });

  it('renders a Vue-native AgDS select container with icon affordance', () => {
    const root = document.createElement('div');

    createApp(SelectVisualFixture).mount(root);

    expect(root.querySelector('.se-select')).not.toBeNull();
    expect(root.querySelector('.se-select__icon')).not.toBeNull();
    expect(root.querySelector('option[value=""]')?.textContent).toBe('Select status');
    expect(root.querySelector('option[value="completed"]')?.hasAttribute('disabled')).toBe(true);
  });
});
