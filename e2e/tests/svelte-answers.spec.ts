import { verifyLegacyNames } from '../lib/legacy-asthma.js';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { answerEverything, answers, CONTROLS, faults, lostAnswers, nonsense, openAll, spills } from '../lib/answers.js';

/**
 * Answer every question of one built Svelte front end, the way a person would, and check that
 * the form keeps the answers:
 *
 *   1. every "Add" button adds two records, the same as each other, and every visible control
 *      takes an answer and still shows it;
 *   2. the answers come back after a reload;
 *   3. submitting opens the report;
 *   4. "Start over" empties the form, and an answer given after it is kept;
 *   5. none of this raises an error, prints "NaN" or "undefined", or leaves a page with a serious
 *      accessibility fault.
 *
 * The welcome-page smoke test sees none of this: forms have crashed on an answer, or ignored
 * every one, with that test green. Run by bin/test-e2e --svelte, which sets BASE_URL and SLUG.
 */
const { BASE_URL, SLUG } = process.env;

test.skip(!BASE_URL || !SLUG, 'BASE_URL and SLUG must be set by bin/test-e2e --svelte');

if (SLUG === 'substance-abuse-assessment') {
  test('past suicidal thoughts do not gate the current question', async ({ page }) => {
    await page.goto(BASE_URL + '/' + SLUG + '/substance-abuse-assessments/new', { waitUntil: 'networkidle' });
    await openAll(page);
    await page.check('input[name="suicidalIdeation"][value="no"]');
    const current = page.locator('input[name="suicidalIdeationCurrent"][value="yes"]');
    await current.check();
    await page.check('input[name="suicidalIdeation"][value="yes"]');
    await page.check('input[name="suicidalIdeation"][value="no"]');
    await expect(current).toBeVisible();
    await expect(current).toBeChecked();
  });
}

if (SLUG === 'apgar-score') {
  const base = BASE_URL + '/apgar-score/apgar-scores/';
  const key = 'apgar-score.front-end-with-svelte.new.v1';
  test('a partial Apgar draft cannot inherit another record’s answers', async ({ page }) => {
    await page.goto(base + 'A', { waitUntil: 'networkidle' });
    await page.fill('#summary-clinicianNote', 'Only in A');
    await page.fill('#context-clinicianName', 'A');
    await page.evaluate((k) => {
      localStorage.setItem(k, JSON.stringify({ identification: { newbornIdentifier: 'B' } }));
    }, key);
    await page.getByRole('link', { name: 'New assessment' }).first().click();
    await expect(page.locator('#identification-newbornIdentifier')).toHaveValue('B');
    await expect(page.locator('#summary-clinicianNote')).toHaveValue('');
    await expect(page.locator('#context-clinicianName')).toHaveValue('');
    await page.fill('#summary-clinicianNote', 'Only in B');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#summary-clinicianNote')).toHaveValue('Only in B');
    await expect(page.locator('#context-clinicianName')).toHaveValue('');
  });

  test('an unreadable Apgar draft survives until explicit reset', async ({ page }) => {
    await page.goto(BASE_URL + '/apgar-score/');
    await page.evaluate((k) => localStorage.setItem(k, '{'), key);
    const messages: string[] = [];
    page.on('dialog', async (dialog) => {
      messages.push(dialog.message());
      await dialog.accept();
    });
    await page.goto(base + 'new', { waitUntil: 'networkidle' });
    expect(messages).toEqual([expect.stringContaining('Autosave is paused')]);
    await expect(page.getByText(/previous progress on this form was restored/i)).toHaveCount(0);
    await page.fill('#summary-clinicianNote', 'Unsaved');
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe('{');
    await page.getByRole('button', { name: 'Start over', exact: true }).click();
    await page.fill('#summary-clinicianNote', 'After reset');
    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.locator('#summary-clinicianNote')).toHaveValue('After reset');
  });
}

if (SLUG === 'cardiology-response') {
  test('cardiology reset and record changes remove retired fields', async ({ page }) => {
    const prefix = 'cardiology-response.front-end-with-svelte.';
    await page.goto(BASE_URL + '/cardiology-response/');
    await page.evaluate((k) => {
      localStorage.setItem(k, JSON.stringify({ patientName: 'Legacy Example', clinicalSummary: 'A' }));
    }, prefix + 'A.v1');
    await page.goto(BASE_URL + '/cardiology-response/cardiology-responses/A', { waitUntil: 'networkidle' });
    await expect(page.locator('#clinicalSummary')).toHaveValue('A');
    await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!).patientFamilyName, prefix + 'A.v1')).toBe('Legacy Example');
    await page.getByRole('button', { name: 'Start over', exact: true }).click();
    await page.fill('#clinicalSummary', 'Replacement');
    const saved = (id: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), prefix + id + '.v1');
    expect(await saved('A')).not.toHaveProperty('patientName');
    await page.getByRole('link', { name: 'New response' }).first().click();
    await expect(page.locator('#clinicalSummary')).toHaveValue('');
    await page.fill('#clinicalSummary', 'B');
    expect(await saved('new')).not.toHaveProperty('patientName');
  });
}

test(`${SLUG ?? 'svelte'} keeps every answer`, async ({ page }) => {
  test.setTimeout(180_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (m) => {
    // Two forms ask for a back end, which does not run here, and then use their samples.
    const refused = m.text().includes('ERR_CONNECTION_REFUSED');
    if (m.type() === 'error' && !refused) errors.push(m.text().split('\n')[0]);
  });
  page.on('dialog', (dialog) => dialog.accept());

  await page.goto(`${BASE_URL}/${SLUG}/`, { waitUntil: 'networkidle' });
  const links = await page.$$eval('a[href^="/"]', (all) => all.map((a) => a.getAttribute('href')!));
  const wizard = links.find((l) => /\/new\/?$/.test(l)) ?? links.find((l) => /\/report\/?$/.test(l));
  expect(wizard, 'the welcome page links to a new form').toBeTruthy();
  await page.goto(BASE_URL + wizard!, { waitUntil: 'networkidle' });
  const form = page.url();

  // 1. The progress bar starts short of full, and is full once everything is answered.
  const bar = page.locator('main progress').first();
  const marked = (await page.locator('main [data-step]').count()) > 0;
  const unanswered = () => bar.evaluate((b: HTMLProgressElement) => b.max - b.value);
  if (marked) {
    expect.soft(await unanswered(), 'a blank form shows as answered').toBeGreaterThan(0);
  }
  const refused = await answerEverything(page);
  expect(errors, 'errors while answering').toEqual([]);
  expect.soft(refused, 'questions that did not keep their answer').toEqual([]);
  // Two questions with one name are one group to the browser: answering one clears the other.
  const shared = await page.evaluate(() => {
    const groups = new Map<string, Set<Element | null>>();
    for (const radio of document.querySelectorAll<HTMLInputElement>('main form input[type="radio"]')) {
      const set = groups.get(radio.name) ?? new Set<Element | null>();
      groups.set(radio.name, set.add(radio.closest('fieldset, [role="radiogroup"]')));
    }
    return [...groups].filter(([name, set]) => name === '' || set.size > 1).map(([name]) => name);
  });
  expect.soft(shared, 'radio questions that share a name, or have none').toEqual([]);
  const twice = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('main [id]')].map((e) => e.id);
    return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  });
  expect.soft(twice, 'ids given to two elements').toEqual([]);
  if (marked) {
    await expect.soft.poll(unanswered, 'answers the progress bar misses').toBe(0);
    await expect
      .soft(page.locator('main .step-list-item:not([data-status="finished"])'), 'unfinished steps')
      .toHaveCount(0);
  }
  expect.soft(await nonsense(page), 'nonsense on the form').toEqual([]);
  expect.soft(await spills(page), 'labels and buttons whose words do not fit').toEqual([]);
  expect.soft(await faults(page), 'accessibility faults on the form').toEqual([]);

  // 2.
  await page.waitForTimeout(700);
  const before = await answers(page);
  await page.reload({ waitUntil: 'networkidle' });
  await openAll(page);
  expect.soft(lostAnswers(before, await answers(page)), 'answers lost on reload').toEqual([]);

  // 3. The report is a page of its own, or replaces the questions.
  const submit = page.locator('main button[type="submit"], main button[data-variant="primary"]').last();
  const questions = await page.locator(CONTROLS).count();
  await submit.click();
  const problems = page.locator('.error-summary');
  const opened = async () =>
    (await problems.count())
      ? `refused: ${(await problems.first().innerText()).replace(/\s+/g, ' ').slice(0, 200)}`
      : (page.url() !== form && /report|view/.test(page.url())) || (await page.locator(CONTROLS).count()) < questions ||
        (await page.locator('#report h2, #report h3').count()) > 0;
  await expect.poll(opened, { message: 'submitting opens the report', timeout: 10_000 }).toBe(true);
  await page.waitForLoadState('networkidle');
  expect(errors, 'errors in the report').toEqual([]);
  expect.soft(await nonsense(page), 'nonsense in the report').toEqual([]);
  expect.soft(await faults(page), 'accessibility faults in the report').toEqual([]);

  // 4.
  await page.goto(form, { waitUntil: 'networkidle' });
  const reset = page.getByRole('button', { name: /^(start over|reset|clear)/i }).first();
  const text = page.locator('main input[type="text"]:visible, main textarea:visible').first();
  if ((await reset.count()) && (await text.count())) {
    await reset.click();
    await expect(text, '"Start over" empties the form').not.toHaveValue('Test answer');
    await text.fill('Second');
    await page.waitForTimeout(700);
    await page.reload({ waitUntil: 'networkidle' });
    await expect(text, 'an answer given after "Start over" is kept').toHaveValue('Second');
  }
  expect(errors).toEqual([]);
});

test('Forward and Download PDF use the edited vaccination record and grade', async ({ page }) => {
  test.skip(SLUG !== 'vaccinations-checklist');
  const key = 'vaccinations-checklist.front-end-with-svelte.new.v1';
  const { personas } = JSON.parse(readFileSync('../forms/vaccinations-checklist/examples/personas.json', 'utf8'));
  await page.goto(`${BASE_URL}/vaccinations-checklist/`);
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(personas[0].state)]);
  await page.goto(`${BASE_URL}/vaccinations-checklist/vaccinations-checklists/new`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /compute compliance/i }).click();
  await expect(page.getByText('Fully Immunised', { exact: true })).toBeVisible();
  await page.goBack();
  await page.locator('#familyName').fill('Example');
  await page.locator('input[name="fluCurrent"][value="no"]').check();
  await page.goForward();
  await expect(page.getByText('Partially Immunised', { exact: true })).toBeVisible();
  await expect(page.getByText('Moderate Risk', { exact: true })).toBeVisible();
  await expect(page.getByText('FLU-001', { exact: true })).toBeVisible();
  await expect(page.locator('main').last()).toContainText('Priya Example');
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PDF' }).click();
  const pdf = execFileSync('pdftotext', ['-layout', await (await download).path(), '-'], { encoding: 'utf8' });
  expect(pdf).toContain('Priya Example');
  expect(pdf).toContain('Partially Immunised');
  expect(pdf).toContain('Moderate Risk');
  expect(pdf).toMatch(/Influenza \(current season\):\s*No/);
});

test('a reopened asthma draft requires a fresh grade before showing a report', async ({ page }) => {
  test.skip(SLUG !== 'asthma-assessment');
  const url = `${BASE_URL}/asthma-assessment/asthma-assessments/new`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.locator('#familyName').fill('Before');
  await page.locator('#dob').fill('1960-06-15');
  const submit = page.getByRole('button', { name: /compute grade/i });
  await submit.click();
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeVisible();
  await page.goBack();
  await page.locator('#familyName').fill('After');
  await page.goForward();
  await expect(page).toHaveURL(url);
  await expect(page.locator('#familyName')).toHaveValue('After');
  await submit.click();
  await expect(page.getByRole('button', { name: 'Download PDF' })).toBeVisible();
  await expect(page.locator('main').last()).toContainText('After');
});

if (SLUG === 'asthma-assessment') {
  test('asthma Svelte restores and imports old names', async ({ page }) => {
    await verifyLegacyNames(page, BASE_URL + '/asthma-assessment/asthma-assessments/new', 'asthma-assessment.front-end-with-svelte.new.v1', '');
  });
}
