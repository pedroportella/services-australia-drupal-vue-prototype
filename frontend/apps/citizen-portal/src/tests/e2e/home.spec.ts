import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';

test('loads the home page', async ({ page }) => {
  attachE2EDiagnostics(page);
  await gotoAppPage(page, '/');
  await expect(page.getByRole('heading', { name: 'Hi, Alex' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('link', { name: 'Create service record' })).toBeVisible();
});
