import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';
import { mockServiceRecordsApi } from './helpers/serviceRecordsApiMock';

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  expect(overflow).toBeLessThanOrEqual(1);
}

test('supports keyboard access, visible focus and validation feedback', async ({ page }) => {
  attachE2EDiagnostics(page);
  await mockServiceRecordsApi(page);
  await gotoAppPage(page, '/records/new');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Citizen Service Record' })).toBeFocused();

  await page.getByRole('button', { name: 'Next' }).click();

  const firstName = page.getByLabel('First name');
  await expect(firstName).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByText('Enter the applicant first name.')).toBeVisible();
  await expect(page.getByText('Enter the applicant last name.')).toBeVisible();
  await expect(page.getByText('Enter the applicant date of birth.')).toBeVisible();
});

test('does not overflow on mobile create-record and validation views', async ({ page }) => {
  attachE2EDiagnostics(page);
  await mockServiceRecordsApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoAppPage(page, '/records/new');
  await expect(page.getByRole('heading', { name: 'Create service record' })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Enter the applicant first name.')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
