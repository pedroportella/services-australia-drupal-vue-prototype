import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTextInput from './AgdsTextInput.vue';

describe('AgdsTextInput', () => {
  it('emits model updates from user input', async () => {
    const root = document.createElement('div');
    const value = ref('');

    createApp({
      components: { AgdsTextInput },
      setup: () => ({ value }),
      template: '<AgdsTextInput id="name" v-model="value" label="Name" />',
    }).mount(root);

    const input = root.querySelector('input');
    expect(input).not.toBeNull();

    input!.value = 'Alex';
    input!.dispatchEvent(new Event('input'));
    await nextTick();

    expect(value.value).toBe('Alex');
  });
});
