# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: create-record.spec.ts >> creates a service record through the wizard with a supporting document
- Location: src/tests/e2e/create-record.spec.ts:3:1

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/Uploaded to Drupal/)
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for getByText(/Uploaded to Drupal/)

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - link "Citizen Service Record" [ref=e5] [cursor=pointer]:
      - /url: /
    - navigation "Primary navigation" [ref=e6]:
      - link "Records" [ref=e7] [cursor=pointer]:
        - /url: /records
      - link "Create record" [ref=e8] [cursor=pointer]:
        - /url: /records/new
  - main [ref=e9]:
    - generic [ref=e10]:
      - paragraph [ref=e11]: Phase 3 frontend hardening
      - heading "Create service record" [level=1] [ref=e12]
      - paragraph [ref=e13]: Complete the wizard, review the payload, then submit the record to the Drupal API.
      - list "Create service record progress" [ref=e14]:
        - listitem [ref=e15]:
          - generic [ref=e16]: "1"
          - text: Applicant details
        - listitem [ref=e17]:
          - generic [ref=e18]: "2"
          - text: Contact details
        - listitem [ref=e19]:
          - generic [ref=e20]: "3"
          - text: Related parties
        - listitem [ref=e21]:
          - generic [ref=e22]: "4"
          - text: Supporting documents
        - listitem [ref=e23]:
          - generic [ref=e24]: "5"
          - text: Review and submit
      - generic [ref=e25]:
        - group "Supporting documents" [ref=e26]:
          - generic [ref=e27]: Supporting documents
          - generic [ref=e28]:
            - paragraph [ref=e29]: Upload supporting documents for the application. Files are persisted immediately to Drupal as file entities, with media metadata returned to the Vue wizard before final submission.
            - generic [ref=e30]:
              - generic [ref=e31]:
                - generic [ref=e32]: Document file *
                - button "Document file" [ref=e33]
                - paragraph [ref=e34]: "Accepted file types: PDF, PNG, JPG, DOC and DOCX. Maximum size: 10 MB."
                - paragraph [ref=e35]: "Selected: identity.pdf (1 KB)"
                - alert [ref=e36]: Unable to upload supporting document.
              - generic [ref=e37]:
                - generic [ref=e38]: Category *
                - combobox "Category" [ref=e39]:
                  - option "Select a category" [selected]
                  - option "Identity document"
                  - option "Income or employment evidence"
                  - option "Relationship or dependant evidence"
                  - option "Residence or address evidence"
                  - option "Other supporting document"
              - generic [ref=e40]:
                - generic [ref=e41]: Notes
                - textbox "Notes" [ref=e42]
              - button "Remove document" [ref=e43] [cursor=pointer]
            - button "Add supporting document" [active] [ref=e44] [cursor=pointer]
        - generic [ref=e45]:
          - button "Back" [ref=e46] [cursor=pointer]
          - button "Next" [ref=e47] [cursor=pointer]
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test('creates a service record through the wizard with a supporting document', async ({ page }) => {
  4  |   await page.goto('/records/new');
  5  | 
  6  |   await page.getByLabel('First name').fill('Alex');
  7  |   await page.getByLabel('Last name').fill('Citizen');
  8  |   await page.getByLabel('Date of birth').fill('1980-01-01');
  9  |   await page.getByRole('button', { name: 'Next' }).click();
  10 | 
  11 |   await page.getByLabel('Email').fill('alex.citizen@example.gov.au');
  12 |   await page.getByLabel('Phone').fill('+61 400 000 000');
  13 |   await page.getByLabel('Residential address').fill('1 Example Street, Brisbane QLD 4000');
  14 |   await page.getByRole('button', { name: 'Next' }).click();
  15 | 
  16 |   await page.getByRole('button', { name: 'Next' }).click();
  17 |   await page.getByRole('button', { name: 'Add supporting document' }).click();
  18 |   await page.getByLabel('Document file').setInputFiles({
  19 |     name: 'identity.pdf',
  20 |     mimeType: 'application/pdf',
  21 |     buffer: Buffer.from('prototype identity document'),
  22 |   });
> 23 |   await expect(page.getByText(/Uploaded to Drupal/)).toBeVisible();
     |                                                      ^ Error: expect(locator).toBeVisible() failed
  24 |   await page.getByLabel('Category').selectOption('identity');
  25 |   await page.getByLabel('Notes').fill('Uploaded as part of the prototype flow.');
  26 |   await page.getByRole('button', { name: 'Next' }).click();
  27 | 
  28 |   await expect(page.getByRole('heading', { name: 'Review and submit' })).toBeVisible();
  29 |   await expect(page.getByText('identity -')).toBeVisible();
  30 |   await expect(page.getByRole('link', { name: 'identity.pdf' })).toBeVisible();
  31 | 
  32 |   await page.getByRole('button', { name: 'Submit record' }).click();
  33 |   await expect(page.getByRole('heading', { name: /Record/ })).toBeVisible();
  34 |   await expect(page.getByRole('heading', { name: 'Supporting documents' })).toBeVisible();
  35 |   await expect(page.getByRole('link', { name: 'identity.pdf' })).toBeVisible();
  36 | });
  37 | 
```