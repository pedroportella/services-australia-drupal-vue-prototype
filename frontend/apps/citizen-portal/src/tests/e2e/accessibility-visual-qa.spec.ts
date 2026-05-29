import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';
import { mockServiceRecordsApi } from './helpers/serviceRecordsApiMock';
import { CitizenServiceRecordPO } from './helpers/CitizenServiceRecordPO';
import { generateCitizenServiceRecordData } from './utils/generateCitizenServiceRecordData';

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

  await page.getByRole('button', { name: 'Save and continue' }).click();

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
  await expect(page.getByRole('heading', { name: 'Create service record', exact: true })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Save and continue' }).click();
  await expect(page.getByText('Enter the applicant first name.')).toBeVisible();
  await expect(page.getByLabel('First name')).toHaveCSS('width', /20\dpx|21\dpx/);
  await expectNoHorizontalOverflow(page);
});

test('keeps mobile record filters, tables and summaries within the viewport', async ({ page }) => {
  attachE2EDiagnostics(page);
  const scenario = generateCitizenServiceRecordData({ scenarioName: 'visual-qa-mobile-record-list' });
  const record = new CitizenServiceRecordPO(page);
  await record.completeAndSubmitScenario(scenario);

  await page.setViewportSize({ width: 390, height: 844 });
  await gotoAppPage(page, '/records');
  await expect(page.getByLabel('Search records')).toHaveCSS('width', /2[6-9]\dpx|3\d\dpx/);
  const recordLink = page.locator('.se-table a').first();
  await expect(recordLink).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await recordLink.click();
  await expect(page.getByRole('heading', { name: /Record/i })).toBeVisible();
  await expect(page.locator('dd.se-summary-list__description').filter({ hasText: /^Submitted$/ })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
