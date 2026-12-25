import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type ElementHandle, type Page } from '@playwright/test';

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
const CONTROLS = 'main select, main input, main textarea, main button[role="radio"]';

test.skip(!BASE_URL || !SLUG, 'BASE_URL and SLUG must be set by bin/test-e2e --svelte');

interface Control {
  tag: string;
  type: string;
  label: string;
  min: string;
  max: string;
  step: string;
  maxLength: number;
  inputMode: string;
  lastOption: number;
}

/** What the control is, or null when it is hidden, fixed or already answered. */
const describeControl = (handle: ElementHandle<Element>): Promise<Control | null> =>
  handle.evaluate((el) => {
    const e = el as HTMLInputElement;
    if (e.dataset.answered || e.disabled || e.readOnly || !e.getClientRects().length) return null;
    if (['file', 'hidden', 'submit', 'reset'].includes(e.type)) return null;
    e.dataset.answered = 'yes';
    const options = [...((el as HTMLSelectElement).options ?? [])];
    return {
      tag: e.tagName,
      type: e.type,
      label: (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || e.id || e.name).trim(),
      min: e.min ?? '',
      max: e.max ?? '',
      step: e.step ?? '',
      maxLength: e.maxLength ?? -1,
      inputMode: e.inputMode,
      lastOption: options.findLastIndex((o) => !o.disabled),
    };
  });

/** A plausible answer to a typed question. */
function answerTo({ type, label, min, max, step, maxLength, inputMode }: Control): string {
  if (type === 'date') return /birth/i.test(label) ? '1960-06-15' : '2026-06-15';
  if (type === 'time') return '10:30';
  if (type === 'datetime-local') return '2026-06-15T10:30';
  if (type === 'month') return '2026-06';
  if (type === 'email') return 'someone@example.com';
  if (type === 'tel') return '01632960001';
  if (type === 'url') return 'https://example.com';
  if (type === 'number' || type === 'range') {
    const low = min === '' ? 0 : Number(min);
    const high = max === '' ? low + 10 : Number(max);
    const unit = step === '' || step === 'any' ? 1 : Number(step);
    return String(Number((low + Math.round((high - low) / 2 / unit) * unit).toFixed(4)));
  }
  if (/\bNHS\b.*\bnumber\b/i.test(label)) return '9434765919';
  if (inputMode === 'numeric' || inputMode === 'decimal') return /year/i.test(label) ? '2000' : '5';
  return 'Test answer'.slice(0, maxLength > 0 ? maxLength : undefined);
}

/** Answer every control not answered yet; the ones that refused, and how many were tried. */
async function answerAll(page: Page, within = CONTROLS): Promise<{ tried: number; refused: string[] }> {
  const refused: string[] = [];
  let tried = 0;
  for (const handle of await page.$$(within)) {
    // An earlier answer may have removed it.
    const control = await describeControl(handle).catch(() => null);
    if (!control) continue;
    tried += 1;
    let wanted: string | number | boolean;
    let kept: string | number | boolean;
    try {
      if (control.tag === 'SELECT') {
        wanted = control.lastOption;
        await handle.selectOption({ index: control.lastOption }, { timeout: 5000 });
        kept = await handle.evaluate((e) => (e as HTMLSelectElement).selectedIndex);
      } else if (control.tag === 'BUTTON') {
        wanted = 'true';
        await handle.evaluate((e) => (e as HTMLButtonElement).click());
        kept = await handle.evaluate((e) => String(e.ariaChecked));
      } else if (control.type === 'radio' || control.type === 'checkbox') {
        wanted = true;
        await handle.evaluate((e) => (e as HTMLInputElement).checked || (e as HTMLInputElement).click());
        kept = await handle.evaluate((e) => (e as HTMLInputElement).checked);
      } else {
        wanted = answerTo(control);
        await handle.fill(wanted, { timeout: 5000 });
        await handle.evaluate((e) => e.dispatchEvent(new Event('change', { bubbles: true })));
        kept = await handle.evaluate((e) => (e as HTMLInputElement).value);
      }
      if (kept !== wanted) refused.push(`${control.label}: gave "${wanted}", shows "${kept}"`);
    } catch (error) {
      // A question that goes away as it is reached was not refused.
      const there = (e: Element) => e.isConnected && !(e as HTMLInputElement).disabled;
      if (await handle.evaluate(there).catch(() => false)) {
        refused.push(`${control.label}: ${String(error).split('\n')[0]}`);
      }
    }
  }
  return { tried, refused };
}

/** Press each "Add" button, and fill in the editor if one opens. */
async function addRecords(page: Page, copies: number): Promise<void> {
  const add = page.locator('main').getByRole('button', { name: /^(\+ ?)?add\b/i });
  const names = [...new Set(await add.allInnerTexts())];
  for (const name of names) {
    for (let copy = 0; copy < copies; copy += 1) {
      const button = add.filter({ hasText: name }).first();
      if (!(await button.isVisible()) || !(await button.isEnabled())) break;
      await button.click();
      const editor = page.locator('dialog[open]');
      if (await editor.count()) {
        const result = await answerAll(page, 'dialog[open] select, dialog[open] input, dialog[open] textarea');
        expect.soft(result.refused, `"${name}" keeps the record fields`).toEqual([]);
        await editor.getByRole('button', { name: 'Done' }).click();
        await expect(editor, `"${name}" accepts a filled-in record`).toHaveCount(0);
      }
    }
  }
}

/** Every visible answer, as "question=answer". */
const answers = (page: Page): Promise<string[]> =>
  page.$$eval(CONTROLS, (all) =>
    (all as HTMLInputElement[])
      .filter((e) => e.type !== 'file' && e.getClientRects().length)
      .map((e) => {
        // Not the id: some are made up afresh each time the page opens.
        const name = (e.labels?.[0]?.innerText || e.getAttribute('aria-label') || e.name).trim();
        const ticked = e.type === 'radio' || e.type === 'checkbox';
        if (e.tagName === 'BUTTON') return `${e.innerText.trim()}=${e.ariaChecked}`;
        return ticked ? `${name}=${e.value}:${e.checked}` : `${name}=${e.value}`;
      }),
  );

/** Labels and buttons too small for their own words, which then lie over what is next to them. */
const spills = (page: Page): Promise<string[]> =>
  page.$$eval('main label, main button', (all) =>
    all
      .filter((e) => e.clientWidth && (e.scrollWidth > e.clientWidth + 4 || e.scrollHeight > e.clientHeight + 4))
      .map((e) => (e as HTMLElement).innerText.trim().slice(0, 80)),
  );

async function nonsense(page: Page): Promise<string[]> {
  const text = await page.locator('main').innerText();
  return text.match(/.{0,40}(\bNaN\b|: undefined\b|\bundefined \/|\[object Object\]).{0,40}/g) ?? [];
}

async function faults(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0].html.slice(0, 160)}`);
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

  // 1. An answer can reveal more questions, so go round until nothing new appears.
  await page.$$eval('main details', (all) => all.forEach((e) => ((e as HTMLDetailsElement).open = true)));
  const refused: string[] = [];
  const answerRounds = async () => {
    for (let round = 0; round < 8; round += 1) {
      const done = await answerAll(page);
      refused.push(...done.refused);
      if (!done.tried) break;
      await page.waitForTimeout(50);
    }
  };
  await addRecords(page, 2);
  await answerRounds();
  // Some lists take the record from boxes of their own, which are full only now.
  await addRecords(page, 1);
  await answerRounds();
  expect(errors, 'errors while answering').toEqual([]);
  expect.soft(refused, 'questions that did not keep their answer').toEqual([]);
  expect.soft(await nonsense(page), 'nonsense on the form').toEqual([]);
  expect.soft(await spills(page), 'labels and buttons whose words do not fit').toEqual([]);
  expect.soft(await faults(page), 'accessibility faults on the form').toEqual([]);

  // 2.
  await page.waitForTimeout(700);
  const before = await answers(page);
  await page.reload({ waitUntil: 'networkidle' });
  await page.$$eval('main details', (all) => all.forEach((e) => ((e as HTMLDetailsElement).open = true)));
  // Consume one occurrence per saved answer. Equal values in two rows must
  // survive twice. Extra controls may appear when a draft is restored.
  const remaining = new Map<string, number>();
  for (const answer of await answers(page)) remaining.set(answer, (remaining.get(answer) ?? 0) + 1);
  const lost = before.filter((answer) => {
    const count = remaining.get(answer) ?? 0;
    if (!count) return true;
    remaining.set(answer, count - 1);
    return false;
  });
  expect.soft(lost, 'answers lost on reload').toEqual([]);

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
