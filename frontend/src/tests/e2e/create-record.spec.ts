import { test, expect } from '@playwright/test';

test('creates a service record through the wizard with a supporting document', async ({ page }) => {
  await page.goto('/records/new');

  await page.getByLabel('First name').fill('Alex');
  await page.getByLabel('Last name').fill('Citizen');
  await page.getByLabel('Date of birth').fill('1980-01-01');
  await page.getByRole('button', { name: 'Next' }).click();

  await page.getByLabel('Email').fill('alex.citizen@example.gov.au');
  await page.getByLabel('Phone').fill('+61 400 000 000');
  await page.getByLabel('Residential address').fill('1 Example Street, Brisbane QLD 4000');
  await page.getByRole('button', { name: 'Next' }).click();

  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Add supporting document' }).click();
  await page.getByLabel('Document file').setInputFiles({
    name: 'identity.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from('prototype identity document'),
  });
  await expect(page.getByText(/Uploaded to Drupal/)).toBeVisible();
  await page.getByLabel('Category').selectOption('identity');
  await page.getByLabel('Notes').fill('Uploaded as part of the prototype flow.');
  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page.getByRole('heading', { name: 'Review and submit' })).toBeVisible();
  await expect(page.getByText('identity -')).toBeVisible();
  await expect(page.getByRole('link', { name: 'identity.pdf' })).toBeVisible();

  await page.getByRole('button', { name: 'Submit record' }).click();
  await expect(page.getByRole('heading', { name: /Record/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Supporting documents' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'identity.pdf' })).toBeVisible();
});
