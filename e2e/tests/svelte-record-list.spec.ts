import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

/**
 * The record lists (allergies, medicines) of one Svelte front end, edited in Lily's record
 * editor. RecordList.svelte is the same file in every form, so one form tests it.
 */
const { BASE_URL, SLUG } = process.env;
const url = `${BASE_URL}/asthma-assessment/asthma-assessments/new`;

test.skip(!BASE_URL || SLUG !== 'asthma-assessment', 'run by bin/test-e2e --svelte asthma-assessment');

test('a record is added, checked, changed and removed', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url, { waitUntil: 'networkidle' });

  const add = page.getByRole('button', { name: 'Add allergy', exact: true });
  await add.click();
  const dialog = page.getByRole('dialog', { name: 'Add allergy' });
  const allergen = dialog.getByLabel('Allergen');
  await expect(allergen).toBeFocused();

  // Nothing entered: the error is on the field, and the editor stays open.
  await dialog.getByRole('button', { name: 'Done' }).click();
  await expect(dialog.getByText('Enter the allergen')).toBeVisible();
  await expect(allergen).toBeFocused();

  await dialog.evaluate((d) =>
    Promise.all(d.getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))),
  );
  const axe = await new AxeBuilder({ page }).include('dialog[open]').analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);

  // Enter confirms the editor, not the wizard around it.
  await allergen.fill('Penicillin');
  await dialog.getByLabel('Severity').selectOption('anaphylaxis');
  await allergen.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(add).toBeFocused();
  await expect(page.locator('.error-summary')).toHaveCount(0);
  expect(page.url()).toBe(url);
  const item = page.getByRole('listitem').filter({ hasText: 'Penicillin' });
  await expect(item).toContainText('Anaphylaxis');

  // A change is kept; Escape leaves the record as it was, and focus goes back.
  const edit = page.getByRole('button', { name: 'Edit allergy: Penicillin' });
  await edit.click();
  const editing = page.getByRole('dialog', { name: 'Edit allergy' });
  await editing.getByLabel('Reaction').fill('Rash');
  await editing.getByRole('button', { name: 'Done' }).click();
  await expect(item).toContainText('Rash');
  await edit.click();
  await editing.getByLabel('Reaction').fill('Not this');
  await page.keyboard.press('Escape');
  await expect(editing).toBeHidden();
  await expect(edit).toBeFocused();
  await expect(item).not.toContainText('Not this');

  // The draft holds the record after a reload.
  await page.waitForTimeout(600);
  await page.reload({ waitUntil: 'networkidle' });
  await expect(item).toContainText('Rash');

  await page.getByRole('button', { name: 'Remove allergy: Penicillin' }).click();
  await expect(item).toHaveCount(0);
  await expect(add).toBeFocused();
  expect(errors).toEqual([]);
});

test('each saved allergy retains its own reaction after reload', async ({ page }) => {
  await page.goto(url, { waitUntil: 'networkidle' });
  const rows = [['Penicillin', 'Rash'], ['Latex', 'Itching']];
  for (const [name, reaction] of rows) {
    await page.getByRole('button', { name: 'Add allergy', exact: true }).click();
    const editor = page.getByRole('dialog');
    await editor.getByLabel('Allergen').fill(name);
    await editor.getByLabel('Reaction').fill(reaction);
    await editor.getByRole('button', { name: 'Done' }).click();
    await expect(editor).toBeHidden();
  }
  await page.waitForTimeout(700);
  await page.reload({ waitUntil: 'networkidle' });
  for (const [name, reaction] of rows) {
    await page.getByRole('button', { name: `Edit allergy: ${name}` }).click();
    const editor = page.getByRole('dialog');
    await expect(editor.getByLabel('Allergen')).toHaveValue(name);
    await expect(editor.getByLabel('Reaction')).toHaveValue(reaction);
    await page.keyboard.press('Escape');
  }
});
