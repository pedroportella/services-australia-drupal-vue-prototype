import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';

test('loads the home page', async ({ page }) => {
  attachE2EDiagnostics(page);
  await gotoAppPage(page, '/');
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Citizen Service Record' })).toBeVisible({ timeout: 15_000 });
  await expect(main.getByText('CSR-1024', { exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Create service record' })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Popular links' })).toBeVisible();
});
