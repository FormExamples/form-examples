import { expect, test } from '@playwright/test';
import { formSlugs, htmlDir } from '../lib/forms.js';
import { serveDir } from '../lib/server.js';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function encode(cell: string, separator: string) {
  if (/^[=+\-@]/.test(cell) && !/^[+-]?\d+(\.\d+)?([eE][+-]?\d+)?$/.test(cell)) cell = "'" + cell;
  return cell.includes(separator) || cell.includes('"') ? '"' + cell.replaceAll('"', '""') + '"' : cell;
}

for (const slug of formSlugs()) {
  const dir = htmlDir(slug);
  const dash = join(dir, 'dashboard.html');
  if (!existsSync(dash) || !readFileSync(dash, 'utf8').includes('table-export')) continue;

  test(`${slug} dashboard CSV/TSV export`, async ({ page }) => {
    const server = await serveDir(dir);
    try {
      const requests: string[] = [];
      await page.route('**/api/**', (route) => {
        requests.push(route.request().url());
        return route.abort();
      });
      await page.goto(`${server.url}/dashboard.html`, { waitUntil: 'networkidle' });
      const demoBtn = page.locator('[data-dashboard-demo-btn]');
      if (await demoBtn.count()) {
        // Explicit demo mode: live API failed, no silent fallback until user clicks demo mode.
        await expect(demoBtn).toBeVisible();
        await demoBtn.click();
      } else if (readFileSync(dash, 'utf8').includes('data-dashboard-source="sample"')) {
        await expect(page.locator('[data-dashboard-source="sample"]')).toBeVisible();
        expect(requests).toEqual([]);
      }
      const rows = await page.evaluate(() => {
        const table = document.querySelector('table[id$="-table"]') ??
          document.querySelector('main table') ?? document.querySelector('table')!;
        const cells = (row: Element) => Array.from(row.querySelectorAll('th, td'),
          (cell) => (cell.textContent ?? '').trim().replace(/\s+/g, ' '));
        const body = Array.from(table.querySelectorAll('tbody tr')).filter((row) =>
          row.checkVisibility({ visibilityProperty: true }) && !row.matches('[hidden], [aria-hidden="true"]') &&
          !(row.children.length === 1 && row.firstElementChild?.hasAttribute('colspan')));
        return [cells(table.querySelector('thead')!), ...body.map(cells)];
      });
      expect(rows[0].length).toBeGreaterThan(1);
      expect(rows.length, 'expected populated sample rows').toBeGreaterThan(1);
      for (const [format, separator] of [['csv', ','], ['tsv', '\t']]) {
        const button = page.getByRole('button', { name: 'Download ' + format.toUpperCase(), exact: true });
        await expect(button).toBeVisible();
        const [download] = await Promise.all([page.waitForEvent('download'), button.click()]);
        expect(download.suggestedFilename().endsWith('.' + format)).toBe(true);
        const chunks: Buffer[] = [];
        for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer);
        const lines = rows.map((row) => row.map((cell) => encode(cell, separator)).join(separator));
        expect(Buffer.concat(chunks).toString('utf8').trimEnd()).toBe(lines.join('\r\n').trimEnd());
      }
    } finally {
      await server.stop();
    }
  });
}

if (formSlugs().includes('cardiology-response')) {
  for (const populated of [true, false]) {
    test('cardiology-response renders ' + (populated ? 'live grades' : 'an empty list'), async ({ page }) => {
      const server = await serveDir(htmlDir('cardiology-response'));
      try {
        const id = 'c6fcc340-3e70-4864-87ab-679906a2eeba';
        const row = {
          response: { id, patientId: 'synthetic-patient', responseStatus: 'final', consultationType: 'clinic-review' },
          grade: { cardiologyResponseId: id, responseClassification: 'critical', severity: 'major',
            completenessPercent: 87, followUpUrgency: 'urgent' },
        };
        await page.route('**/api/cardiology-response/dashboard', (route) => route.fulfill({ json: populated ? [row] : [] }));
        await page.goto(server.url + '/dashboard.html', { waitUntil: 'networkidle' });
        await expect(page.locator('#status-banner')).toBeHidden();
        await expect(page.locator('tbody tr')).toHaveCount(populated ? 1 : 0);
        if (populated) {
          await expect(page.locator('tbody')).toContainText('synthetic-patient');
          await expect(page.locator('tbody')).toContainText('87%');
          await expect(page.locator('tbody')).toContainText('Unknown');
        } else await expect(page.locator('#responses-empty-message')).toBeVisible();
      } finally {
        await server.stop();
      }
    });
  }
}

if (formSlugs().includes('qrisk3-cardiovascular-disease-risk-score')) {
  test('qrisk3 dashboard renders live rows, empty DB, error with retry, and explicit demo mode', async ({ page }) => {
    const server = await serveDir(htmlDir('qrisk3-cardiovascular-disease-risk-score'));
    try {
      const url = '**/api/qrisk3-cardiovascular-disease-risk-score/dashboard/assessments';
      let mode: 'fail' | 'empty' | 'populated' = 'fail';
      await page.route(url, (route) => {
        if (mode === 'fail') return route.abort();
        if (mode === 'empty') return route.fulfill({ json: { items: [], total: 0 } });
        return route.fulfill({
          json: {
            total: 1,
            items: [{
              id: '11111111-1111-4111-8111-111111111111',
              patientIdentifier: 'PT-LIVE-001',
              patientName: 'Patel, Priya',
              careSetting: 'general-practice',
              inputStatus: 'complete',
              flagCount: 1,
              assessedAt: '2026-09-01',
            }],
          },
        });
      });

      // 1. Failed API shows error + Retry and does NOT silently load sample rows.
      await page.goto(server.url + '/dashboard.html', { waitUntil: 'networkidle' });
      await expect(page.locator('#dashboard-error-banner')).toBeVisible();
      await expect(page.locator('tbody tr')).toHaveCount(0);

      // 2. Retry against empty DB shows zero rows and hides error banner.
      mode = 'empty';
      await page.locator('#dashboard-retry-btn').click();
      await expect(page.locator('#dashboard-error-banner')).toBeHidden();
      await expect(page.locator('tbody tr')).toHaveCount(0);
      await expect(page.locator('#patients-empty-message')).toContainText('No assessments recorded in the database.');

      // 3. Reload against populated API shows live row.
      mode = 'populated';
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.locator('#dashboard-error-banner')).toBeHidden();
      await expect(page.locator('tbody tr')).toHaveCount(1);
      await expect(page.locator('tbody')).toContainText('Patel, Priya');
      await expect(page.locator('tbody')).toContainText('PT-LIVE-001');

      // 4. Explicit demo mode loads sample rows after failure.
      mode = 'fail';
      await page.reload({ waitUntil: 'networkidle' });
      await expect(page.locator('#dashboard-error-banner')).toBeVisible();
      await page.locator('#dashboard-demo-btn').click();
      await expect(page.locator('#dashboard-demo-banner')).toBeVisible();
      expect(await page.locator('tbody tr').count()).toBeGreaterThan(1);
    } finally {
      await server.stop();
    }
  });
}
