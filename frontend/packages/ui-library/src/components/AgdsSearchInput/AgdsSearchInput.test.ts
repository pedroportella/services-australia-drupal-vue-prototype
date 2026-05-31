import { createApp, nextTick, ref } from 'vue';
import { describe, expect, it } from 'vitest';
import AgdsSearchInput from './AgdsSearchInput.vue';

const searchValue = ref('');

const SearchFixture = {
  components: { AgdsSearchInput },
  setup: () => ({ value: searchValue }),
  template: '<AgdsSearchInput id="record-search" v-model="value" label="Search records" placeholder="Search reference or applicant" />',
};

describe('AgdsSearchInput', () => {
  it('renders an icon-led search input and emits model updates', async () => {
    const root = document.createElement('div');
    searchValue.value = '';

    createApp(SearchFixture).mount(root);

    const input = root.querySelector<HTMLInputElement>('input[type="search"]');
    expect(root.querySelector('.se-search-input .se-icon')).not.toBeNull();
    expect(input?.getAttribute('placeholder')).toBe('Search reference or applicant');

    input!.value = 'CSR-1024';
    input!.dispatchEvent(new Event('input'));
    await nextTick();

    expect(searchValue.value).toBe('CSR-1024');
  });
});
