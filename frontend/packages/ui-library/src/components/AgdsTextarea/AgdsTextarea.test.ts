import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsTextarea from './AgdsTextarea.vue';

describe('AgdsTextarea', () => {
  it('emits model updates from user input', async () => {
    const root = document.createElement('div');
    const value = ref('');

    createApp({
      components: { AgdsTextarea },
      setup: () => ({ value }),
      template: '<AgdsTextarea id="notes" v-model="value" label="Notes" />',
    }).mount(root);

    const textarea = root.querySelector('textarea');
    expect(textarea).not.toBeNull();

    textarea!.value = 'Document notes';
    textarea!.dispatchEvent(new Event('input'));
    await nextTick();

    expect(value.value).toBe('Document notes');
  });
});
