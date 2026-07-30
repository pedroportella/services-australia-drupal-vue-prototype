import { expect, test } from '@playwright/test';
import { attachE2EDiagnostics, gotoAppPage } from './helpers/e2ePage';

test('loads the home page', async ({ page }) => {
  attachE2EDiagnostics(page);
  await gotoAppPage(page, '/');
  const main = page.getByRole('main');

  await expect(main.getByRole('heading', { name: 'Citizen Service Record' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Frontend mock mode', { exact: true })).toBeVisible();
  await expect(main.getByText('CSR-1024', { exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Create service record' })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Popular links' })).toBeVisible();
  await expect(main.getByRole('heading', { name: 'Need help?' })).toBeVisible();
});

test('keeps the dashboard zones aligned to the app content rail', async ({ page }) => {
  attachE2EDiagnostics(page);
  await page.setViewportSize({ width: 1920, height: 1200 });
  await gotoAppPage(page, '/');

  const metrics = await page.evaluate(() => {
    function rect(selector: string) {
      const element = document.querySelector(selector);

      if (!element) {
        return null;
      }

      const elementRect = element.getBoundingClientRect();

      return {
        x: Math.round(elementRect.x),
        width: Math.round(elementRect.width),
        height: Math.round(elementRect.height),
      };
    }

    const cards = Array.from(document.querySelectorAll('.dashboard-page .se-action-card')).map((card) => {
      const cardRect = card.getBoundingClientRect();

      return {
        x: Math.round(cardRect.x),
        width: Math.round(cardRect.width),
        height: Math.round(cardRect.height),
      };
    });

    return {
      contentColumn: rect('.se-app-layout__content'),
      footerInner: rect('.se-footer__inner'),
      page: rect('.dashboard-page'),
      featureList: rect('.dashboard-page .se-feature-link-list'),
      support: rect('.dashboard-page__support-card'),
      cards,
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  });

  expect(metrics.page).not.toBeNull();
  expect(metrics.contentColumn).not.toBeNull();
  expect(metrics.footerInner).not.toBeNull();
  expect(metrics.featureList).not.toBeNull();
  expect(metrics.support).not.toBeNull();
  expect(metrics.cards).toHaveLength(2);
  expect(metrics.overflow).toBeLessThanOrEqual(1);

  const [firstCard, secondCard] = metrics.cards;

  const contentRailWidth = metrics.featureList!.width;
  const pageLeftInset = metrics.page!.x - metrics.contentColumn!.x;
  const pageRightInset = metrics.contentColumn!.x + metrics.contentColumn!.width - (metrics.page!.x + metrics.page!.width);

  expect(firstCard.width).toBeGreaterThanOrEqual(460);
  expect(firstCard.height).toBeGreaterThanOrEqual(200);
  expect(Math.abs(pageLeftInset - pageRightInset)).toBeLessThanOrEqual(1);
  expect(metrics.page!.x).toBe(metrics.footerInner!.x);
  expect(metrics.page!.width).toBe(metrics.footerInner!.width);
  expect(secondCard.x - (firstCard.x + firstCard.width)).toBe(24);
  expect(metrics.featureList!.x).toBe(firstCard.x);
  expect(metrics.featureList!.width).toBe(metrics.page!.width - 64);
  expect(firstCard.width + secondCard.width + 24).toBe(contentRailWidth);
  expect(metrics.support!.x).toBe(firstCard.x);
  expect(metrics.support!.width).toBeGreaterThanOrEqual(540);
  expect(metrics.support!.width).toBeLessThan(contentRailWidth);
});
