import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';
import { mockServiceRecordsApi } from './helpers/serviceRecordsApiMock';
import { CitizenServiceRecordPO } from './helpers/CitizenServiceRecordPO';
import { generateCitizenServiceRecordData } from './utils/generateCitizenServiceRecordData';
import { e2eEnvironment } from './helpers/e2eEnvironment';

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  expect(overflow).toBeLessThanOrEqual(1);
}

async function expectMainAreaRhythm(page: import('@playwright/test').Page) {
  await expect(page.locator('.se-app-layout__main')).toHaveCSS('padding', '0px');
  await expect(page.getByRole('main')).toHaveCSS('color', 'rgb(49, 49, 49)');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(255, 255, 255)');
  await expectNoHorizontalOverflow(page);
}

async function expectHeadingScale(page: import('@playwright/test').Page, headingName: string) {
  const heading = page.getByRole('heading', { name: headingName, level: 1 });

  await expect(heading).toHaveCSS('font-size', '40px');
  await expect(heading).toHaveCSS('line-height', '52px');
  await expect(heading).toHaveCSS('color', 'rgb(49, 49, 49)');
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
  await expect(page.getByRole('alert')).toContainText('There is a problem');
  await expect(page.getByRole('link', { name: 'Enter the applicant first name.' })).toHaveAttribute('href', /#applicant-first-name$/);
  await expect(page.locator('#applicant-first-name-error')).toBeVisible();
  await expect(page.locator('#applicant-last-name-error')).toBeVisible();
  await expect(page.locator('#applicant-date-of-birth-error')).toBeVisible();
});

test('does not overflow on mobile create-record and validation views', async ({ page }) => {
  attachE2EDiagnostics(page);
  await mockServiceRecordsApi(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await gotoAppPage(page, '/records/new');
  await expect(page.getByRole('heading', { name: 'Create service record', exact: true })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole('button', { name: 'Save and continue' }).click();
  await expect(page.locator('#applicant-first-name-error')).toBeVisible();
  await expect(page.getByLabel('First name')).toHaveCSS('width', /3[0-4]\dpx/);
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
  await expect(page.getByLabel('Sort by')).toHaveValue('submittedAt:descending');
  await expect(page.locator('.se-search-input .se-icon')).toBeVisible();
  await expect(page.getByRole('tablist', { name: 'Record status' })).toBeVisible();

  if (!e2eEnvironment.useMockApi) {
    await expect(page.getByRole('tab', { name: /All records \d+/ })).toHaveAttribute('aria-selected', 'true');
    await expect(page.locator('.se-table__caption')).toContainText(/Showing 1-\d+ of \d+ records/);
    await expect(page.locator('.se-table__select-all-row')).toContainText('Select all rows');
    await expect(page.locator('.se-table__table tbody .se-status-badge').first()).toHaveClass(/se-status-badge--subtle/);
    await expect(page.locator('.se-table__table tbody td').first()).toHaveCSS('padding', '12px');
    await expect(page.locator('.se-table__sort-button').first()).toHaveCSS('padding', '12px');
    await expect(page.locator('.records-list-page__help-callout')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Need help?' })).toBeVisible();

    const firstSubmittedRecordCheckbox = page.getByRole('checkbox', { name: /Select submitted record/ }).first();

    await firstSubmittedRecordCheckbox.check();
    await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record selected.');
    await page.getByRole('button', { name: 'Mark as under review' }).click();
    await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record marked as under review.');
    await expect(page.getByRole('tab', { name: /Under review [1-9]\d*/ })).toBeVisible();
    await expect(page.locator('.se-table__scroll-hint')).toContainText('Scroll horizontally');
    await expect(page.locator('.se-table__scroller[data-table-scroller]')).toBeVisible();

    const recordLink = page.locator('.se-table a').first();
    await expect(recordLink).toBeVisible();
    await recordLink.click();
    await expect(page.getByRole('heading', { name: /Record/i })).toBeVisible();
    await expect(page.locator('dd.se-summary-list__description').filter({ hasText: /^Under review$/ })).toBeVisible();
    await expectNoHorizontalOverflow(page);
    return;
  }

  await expect(page.getByRole('tab', { name: 'All records 37' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'Under review 12' }).click();
  await expect(page.getByRole('tab', { name: 'Under review 12' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.se-table__caption')).toContainText('Showing 1-10 of 12 records filtered from 37 records');
  await expect(page.locator('.se-table__table')).toHaveAttribute('aria-rowcount', '12');
  await expect(page.locator('.se-table__select-all-row')).toContainText('Select all rows');
  await expect(page.getByRole('checkbox', { name: 'Select all submitted records on this page' })).toBeVisible();
  await expect(page.locator('th.se-table__selection-heading')).toContainText('Select');
  await expect(page.locator('.se-table__table tbody .se-status-badge').first()).toHaveClass(/se-status-badge--subtle/);
  await expect(page.locator('.se-table__table tbody td').first()).toHaveCSS('padding', '12px');
  await expect(page.locator('.se-table__sort-button').first()).toHaveCSS('padding', '12px');
  await expect(page.getByRole('navigation', { name: 'Submitted records pagination' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('1 – 10 of 12 records');
  await expect(page.getByLabel('Items per page')).toHaveValue('10');
  await expect(page.getByRole('button', { name: 'Go to page 1' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Go to next page' })).toBeVisible();
  await expect(page.locator('.records-list-page__help-callout')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Need help?' })).toBeVisible();
  await expect(page.locator('.records-list-page__help-callout')).toContainText('Services Australia support team');
  await expect(page.getByRole('link', { name: 'Go to Help' })).toHaveAttribute('href', '/help');
  await page.getByRole('tab', { name: 'All records 37' }).click();
  await expect(page.locator('.se-table__caption')).toContainText('Showing 1-10 of 37 records');
  await expect(page.getByRole('navigation', { name: 'Submitted records pagination' })).toBeVisible();
  await expect(page.getByRole('status')).toContainText('1 – 10 of 37 records');
  await expect(page.locator('th.se-table__actions-heading')).toHaveCSS('text-align', 'right');
  await expect(page.getByLabel('Items per page')).toHaveValue('10');
  await expect(page.getByRole('button', { name: 'Go to page 1' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Go to previous page' })).toHaveCount(0);
  const firstSubmittedRecordCheckbox = page.getByRole('checkbox', { name: /Select submitted record/ }).first();

  await firstSubmittedRecordCheckbox.check();
  await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record selected.');
  await expect(page.getByRole('heading', { name: '1 submitted record selected', level: 3 })).toBeVisible();
  await page.getByRole('button', { name: 'Mark as under review' }).click();
  await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record marked as under review.');
  await expect(page.getByRole('tab', { name: 'Under review 13' })).toBeVisible();
  await expect(page.locator('.se-table__scroll-hint')).toContainText('Scroll horizontally');
  await expect(page.locator('.se-table__scroller[data-table-scroller]')).toBeVisible();
  await expect(page.locator('.se-table__scroller')).toHaveAttribute('role', 'region');
  await expect(page.locator('.se-table__scroller')).toHaveAttribute('tabindex', '0');
  await expect(page.locator('.se-table__scroll-controls')).toBeVisible();
  await expect(page.locator('.se-table__scroll-controls')).toHaveAttribute('aria-hidden', 'true');
  await expect(page.locator('.se-table__scroll-track')).toBeVisible();
  await expect(page.locator('.se-table__scroll-thumb')).toBeVisible();
  await expect(page.locator('.se-table__table')).toHaveAttribute('aria-rowcount', '37');
  await expect(page.locator('.se-table__table tbody tr').first()).toContainText(/\d{1,2} [A-Za-z]+ 20\d{2}/);
  await expect(page.locator('.se-table__table tbody tr').first()).not.toContainText(/T00:00:00\.000Z/);
  await page.getByRole('button', { name: 'Go to next page' }).click();
  await expect(page.locator('.se-table__announcement')).toContainText('Page 2 selected.');
  await expect(page.locator('.se-table__caption')).toContainText('Showing 11-20 of 37 records');
  await expect(page.getByRole('status')).toContainText('11 – 20 of 37 records');
  await expect(page.getByRole('button', { name: 'Go to page 2' })).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('.se-table__table tbody tr').first()).toHaveAttribute('aria-rowindex', '11');
  await page.getByRole('button', { name: 'Applicant' }).click();
  await expect(page.locator('.se-table__announcement')).toContainText('Sorted by Applicant ascending.');
  await expect(page.locator('th[aria-sort="ascending"]').filter({ hasText: 'Applicant' })).toBeVisible();
  await expect(page.getByLabel('Sort by')).toHaveValue('applicantName:ascending');
  await expect(page.locator('.se-table__caption')).toContainText('Showing 1-10 of 37 records');
  await page.getByRole('button', { name: 'Reference' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.se-table__announcement')).toContainText('Sorted by Reference ascending.');
  await expect(page.locator('th[aria-sort="ascending"]').filter({ hasText: 'Reference' })).toBeVisible();
  await expect(page.getByLabel('Sort by')).toHaveValue('referenceNumber:ascending');
  await page.getByLabel('Items per page').selectOption('20');
  await expect(page.locator('.se-table__announcement')).toContainText('Items per page changed to 20.');
  await expect(page.locator('.se-table__caption')).toContainText('Showing 1-20 of 37 records');
  await expect(page.getByRole('status')).toContainText('1 – 20 of 37 records');
  await expect(page.getByLabel('Items per page')).toHaveValue('20');
  const rowActionButton = page.getByRole('button', { name: /Actions for record/ }).first();

  await rowActionButton.click();
  await expect(page.getByRole('menu')).toBeVisible();
  await expect(page.getByRole('menuitem', { name: 'View record' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);
  await expect(rowActionButton).toBeFocused();

  await rowActionButton.click();
  await page.getByRole('menuitem', { name: 'View record' }).click();
  await expect(page.getByRole('heading', { name: /Record/i })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await gotoAppPage(page, '/records');
  const recordLink = page.locator('.se-table a').first();
  await expect(recordLink).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await recordLink.click();
  await expect(page.getByRole('heading', { name: /Record/i })).toBeVisible();
  await expect(page.locator('dd.se-summary-list__description').filter({ hasText: /^Under review$/ })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});

test('sends records list and batch controls through the API contract', async ({ page }) => {
  attachE2EDiagnostics(page);
  const apiState = await mockServiceRecordsApi(page);

  await page.route('**/assets/runtime-config.js', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `window.seRuntimeConfig = {
        apiBaseUrl: '/api',
        mockApi: false,
        environmentLabel: 'Playwright API mock',
      };`,
    });
  });
  await gotoAppPage(page, '/records');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    sort: 'submittedAt',
    direction: 'descending',
    page: 1,
    pageSize: 10,
  });

  await page.getByRole('tab', { name: 'All records 36' }).focus();
  await page.keyboard.press('End');
  const completedTab = page.getByRole('tab', { name: 'Completed 12' });

  await expect(completedTab).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    status: 'COMPLETED',
    page: 1,
    pageSize: 10,
  });

  await completedTab.focus();
  await page.keyboard.press('ArrowLeft');
  const underReviewTab = page.getByRole('tab', { name: 'Under review 12' });

  await expect(underReviewTab).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({ status: 'UNDER_REVIEW' });

  await underReviewTab.focus();
  await page.keyboard.press('Home');
  await expect(page.getByRole('tab', { name: 'All records 36' })).toHaveAttribute('aria-selected', 'true');
  await page.getByLabel('Search records').fill('Nina');
  await expect(page.locator('.se-table__announcement')).toContainText('Search applied.');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    search: 'Nina',
    sort: 'submittedAt',
    direction: 'descending',
    page: 1,
    pageSize: 10,
  });

  await page.getByLabel('Search records').clear();
  await expect(page.locator('.se-table__announcement')).toContainText('Search cleared.');
  await page.getByLabel('Sort by').selectOption('applicantName:ascending');
  await expect(page.locator('.se-table__announcement')).toContainText('Sorted by Applicant ascending.');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    sort: 'applicantName',
    direction: 'ascending',
    page: 1,
    pageSize: 10,
  });

  await page.getByRole('button', { name: 'Go to next page' }).click();
  await expect(page.locator('.se-table__announcement')).toContainText('Page 2 selected.');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    sort: 'applicantName',
    direction: 'ascending',
    page: 2,
    pageSize: 10,
  });

  await page.getByLabel('Items per page').selectOption('20');
  await expect(page.locator('.se-table__announcement')).toContainText('Items per page changed to 20.');
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    page: 1,
    pageSize: 20,
  });

  await page.getByRole('checkbox', { name: /Select submitted record/ }).first().check();
  await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record selected.');
  await page.getByRole('button', { name: 'Mark as under review' }).click();
  await expect(page.locator('.se-table__announcement')).toContainText('1 submitted record marked as under review.');
  await expect.poll(() => apiState.batchStatusRequests.at(-1)).toMatchObject({
    status: 'UNDER_REVIEW',
  });
  expect(apiState.batchStatusRequests.at(-1)?.recordIds).toHaveLength(1);
  await expect.poll(() => apiState.listRequests.at(-1)).toMatchObject({
    sort: 'applicantName',
    direction: 'ascending',
    page: 1,
    pageSize: 20,
  });
});

test('keeps main-area spacing and typography owned by page layouts', async ({ page }) => {
  attachE2EDiagnostics(page);
  await mockServiceRecordsApi(page);

  await gotoAppPage(page, '/');
  await expectMainAreaRhythm(page);
  await expectHeadingScale(page, 'Citizen Service Record');
  await expect(page.locator('.dashboard-page.se-page-content')).toBeVisible();

  await gotoAppPage(page, '/records');
  await expectMainAreaRhythm(page);
  await expectHeadingScale(page, 'Submitted records');
  await expect(page.locator('.page-section')).toHaveCount(0);
  await expect(page.locator('.se-page-content').first()).toBeVisible();
  await expect(page.locator('.se-table__scroller')).toHaveAttribute('tabindex', '-1');
  await expect(page.locator('.se-table__scroll-hint')).toHaveCount(0);

  await gotoAppPage(page, '/records/new');
  await expectMainAreaRhythm(page);
  await expectHeadingScale(page, 'Create service record');
  await expect(page.locator('.se-app-layout__sidebar')).toHaveCount(0);
  await expect(page.locator('.se-form-page-layout')).toBeVisible();
});

test('keeps remaining form controls and mobile progress behaviour aligned', async ({ page }) => {
  attachE2EDiagnostics(page);
  await mockServiceRecordsApi(page);

  await page.setViewportSize({ width: 390, height: 844 });
  await gotoAppPage(page, '/records/new');
  await expect(page.locator('.se-progress-indicator__mobile')).not.toHaveAttribute('open', '');
  await expect(page.locator('.se-progress-indicator__desktop')).toBeHidden();
  await expectNoHorizontalOverflow(page);

  await page.setViewportSize({ width: 1440, height: 900 });
  await gotoAppPage(page, '/records/new');
  await page.getByLabel('First name').fill('Marta');
  await page.getByLabel('Last name').fill('Garcia');
  await page.getByLabel('Date of birth').fill('1990-01-01');
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await page.getByLabel('Email').fill('marta.garcia@example.com');
  await page.getByLabel('Phone').fill('0499888777');
  await page.getByLabel('Residential address').fill('1 Service Street, Brisbane');
  await page.getByRole('button', { name: 'Save and continue' }).click();
  await page.getByRole('button', { name: 'Save and continue' }).click();

  await expect(page.locator('legend').filter({ hasText: 'Supporting documents' })).toBeVisible();
  await page.getByRole('button', { name: 'Add supporting document' }).click();

  await expect(page.getByLabel('Document file')).toHaveCSS('width', '384px');
  await expect(page.getByLabel('Category')).toHaveCSS('width', '288px');
  await expect(page.getByLabel('Notes')).toHaveCSS('width', '384px');
  await expect(page.locator('.se-select__icon')).toHaveCSS('right', '16px');
  await expect(page.getByLabel('Category')).toHaveCSS('padding-right', '48px');

  await page.getByRole('button', { name: 'Save and continue' }).click();
  await expect(page.getByRole('alert')).toContainText('There is a problem');
  await expect(page.getByLabel('Document file')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Category')).toHaveAttribute('aria-invalid', 'true');
  await expectNoHorizontalOverflow(page);
});
