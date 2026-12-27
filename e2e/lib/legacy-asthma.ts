import { expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { REPO_ROOT } from './forms.js';

export async function verifyLegacyNames(page: Page, url: string, key: string, prefix: string) {
  const file = join(REPO_ROOT, 'e2e/fixtures/asthma-before-name-change.json');
  const json = readFileSync(file, 'utf8');
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(([k, value]) => localStorage.setItem(k, value), [key, json]);
  await page.reload({ waitUntil: 'networkidle' });
  const given = page.locator('#' + prefix + 'givenName');
  const family = page.locator('#' + prefix + 'familyName');
  await expect(given).toHaveValue('Ashley');
  await expect(family).toHaveValue('Example');
  await given.fill('Different');
  await family.fill('Person');
  const upload = page.locator('input[type=file]');
  await upload.setInputFiles(file);
  await expect(given).toHaveValue('Ashley');
  await expect(family).toHaveValue('Example');
  await page.reload({ waitUntil: 'networkidle' });
  await expect(given).toHaveValue('Ashley');
  const current = JSON.parse(json);
  Object.assign(current.demographics, { givenName: '', familyName: 'Current' });
  await upload.setInputFiles({ name: 'mixed.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(current)) });
  await expect(given).toHaveValue('');
  await expect(family).toHaveValue('Current');
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key);
  expect(saved.demographics).not.toHaveProperty('lastName');
  expect(saved.demographics).not.toHaveProperty('firstName');
}
