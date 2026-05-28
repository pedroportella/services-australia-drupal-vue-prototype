import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';

test('loads the home page', async ({ page }) => {
  attachE2EDiagnostics(page);
  await gotoAppPage(page, '/');
  await expect(page.getByRole('heading', { name: 'Citizen Service Record Prototype' })).toBeVisible({ timeout: 15_000 });
});
