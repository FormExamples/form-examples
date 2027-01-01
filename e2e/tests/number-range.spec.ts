import { expect, test, type Page } from '@playwright/test';
import { openAll } from '../lib/answers.js';
import { formSlugs, htmlDir } from '../lib/forms.js';
import { serveDir } from '../lib/server.js';

/**
 * Every number question with a limit refuses a value outside it: the page says
 * which, and shows no report. Types ten times the maximum into every field, then
 * one less than the minimum, and submits each time.
 */
const { BASE_URL, SLUG } = process.env;

/** Puts an out-of-range value into every visible limited field; returns how many. */
const fillOutOfRange = (page: Page, side: 'max' | 'min') =>
  page.evaluate((which) => {
    let filled = 0;
    for (const field of document.querySelectorAll<HTMLInputElement>('main input[type="number"]')) {
      if (field.disabled || field.readOnly || !field.getClientRects().length) continue;
      const limit = field.getAttribute(which);
      let value = '';
      if (limit !== null && limit !== '') {
        const n = Number(limit);
        value = String(which === 'min' ? n - 1 : n > 0 ? n * 10 : n + 1000);
        filled += 1;
      }
      field.value = value;
      field.dispatchEvent(new Event('input', { bubbles: true }));
      field.dispatchEvent(new Event('change', { bubbles: true }));
    }
    return filled;
  }, side);

// A form without a grading button marks the field itself.
async function refusesBoth(
  page: Page,
  submit: (() => Promise<void>) | null,
  reportShown: () => Promise<boolean>,
) {
  for (const side of ['max', 'min'] as const) {
    const filled = await fillOutOfRange(page, side);
    if (!filled) continue;
    if (!submit) {
      await expect(page.locator('main input[type="number"][aria-invalid="true"]')).toHaveCount(filled);
      continue;
    }
    // A form without novalidate never submits: the browser itself names the field.
    const native = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLFormElement>('main form')].some((form) => !form.noValidate),
    );
    const questions = await page.locator('main input').count();
    await submit();
    if (native) {
      await page.waitForTimeout(500);
      expect(await page.locator('main input').count(), 'the questions are still there').toBe(questions);
      expect(await page.locator('main input[type="number"]:invalid').count()).toBeGreaterThanOrEqual(filled);
      expect(await reportShown(), `a report is shown for values past the ${side}`).toBe(false);
      continue;
    }
    const refusals = page.locator('.error-summary li').filter({ hasText: 'is not accepted' });
    await expect(refusals, `fields refused below or above their ${side}`).toHaveCount(filled);
    expect(await reportShown(), `a report is shown for values past the ${side}`).toBe(false);
  }
}

if (BASE_URL && SLUG) {
  test(`${SLUG} refuses numbers outside their limits`, async ({ page }) => {
    await page.goto(`${BASE_URL}/${SLUG}/`, { waitUntil: 'networkidle' });
    const links = await page.$$eval('a[href^="/"]', (all) => all.map((a) => a.getAttribute('href')!));
    const wizard = links.find((l) => /\/new\/?$/.test(l)) ?? links.find((l) => /\/report\/?$/.test(l));
    expect(wizard, 'the welcome page links to a new form').toBeTruthy();
    await page.goto(BASE_URL + wizard!, { waitUntil: 'networkidle' });
    await openAll(page);
    const form = page.url();
    const submit = page.locator('main button[type="submit"], main button[data-variant="primary"]').last();
    await refusesBoth(
      page,
      () => submit.click(),
      async () => page.url() !== form,
    );
  });
} else if (!process.env.SLUG) {
  for (const slug of formSlugs()) {
    test(`${slug} HTML refuses numbers outside their limits`, async ({ page }) => {
      const server = await serveDir(htmlDir(slug));
      try {
        await page.goto(`${server.url}/index.html`, { waitUntil: 'networkidle' });
        await openAll(page);
        const button = page.locator('#submit-btn, #grade-button, #validate-button').first();
        await refusesBoth(
          page,
          (await button.count()) ? () => button.click() : null,
          () => page.locator('#report h2, #report h3').first().isVisible(),
        );
      } finally {
        await server.stop();
      }
    });
  }
}
