import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsSelect from './AgdsSelect.vue';

describe('AgdsSelect', () => {
  it('emits model updates from user selection', async () => {
    const root = document.createElement('div');
    const value = ref('');

    createApp({
      components: { AgdsSelect },
      setup: () => ({
        value,
        options: [
          { value: '', label: 'Select one' },
          { value: 'identity', label: 'Identity document' },
        ],
      }),
      template: '<AgdsSelect id="category" v-model="value" label="Category" :options="options" />',
    }).mount(root);

    const select = root.querySelector('select');
    expect(select).not.toBeNull();

    select!.value = 'identity';
    select!.dispatchEvent(new Event('change'));
    await nextTick();

    expect(value.value).toBe('identity');
  });
});
