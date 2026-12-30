#!/usr/bin/env node
// bin/verify-personas — for every eligible form, drives the real wizard
// through a headless browser for EVERY entry in examples/personas.json:
// inject that persona's state via window.__FORM_STATE__.setState() (the
// same cross-module contract js/form-export.js/js/form-import.js use),
// click the real #submit-btn, and assert the wizard actually completed —
// no page error, no validation errors surfaced, and #report rendered a
// real result instead of the empty-state placeholder.
//
// Compare the visible result and flags after the wizard fills missing
// required inputs. Only explicitly pinned validation refusals may block.
// Each pin binds the normalized full report to its engine expectation.
// Review changes using the named form and the actual report in a failure.
//
// Each persona gets its own fresh page (not just a fresh setState() call
// on a shared page): reusing one page across a form's several personas
// hid a real race — a stale async effect from the previous persona could
// overwrite #report right after the current persona's submit had
// rendered it, making a persona fail only when checked after another one
// on the same page, never in isolation. Pages are cheap (no new browser
// process); only the per-form static file server is shared/reused.
//
// Scoped to forms with: a #submit-btn + window.__FORM_STATE__ (the wizard
// shape this script can drive generically) AND a real examples/
// personas.json with at least one persona carrying a `state`. Forms
// missing any of these are reported as SKIP, not silently omitted.
//
// Usage:
//   node e2e/verify-personas.mjs [slug...]
//
// With no slugs, run the full eligible fleet. Unexpected validation
// errors, missing reports and changed outputs all fail the check.

import { setWizardState } from './lib/wizard-state.mjs';
import { chromium } from '@playwright/test';
import { checkReport, reportPin } from './lib/report-check.mjs';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(fileURLToPath(import.meta.url), '..');
const REPO_ROOT = resolve(HERE, '..');

const pins = JSON.parse(readFileSync(join(HERE, 'fixtures/browser-reports.json'), 'utf8'));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};

async function serveDir(root) {
  const server = createServer((req, res) => {
    const rawPath = decodeURIComponent((req.url ?? '/').split('?')[0]);
    let rel = normalize(rawPath).replace(/^(\.\.[/\\])+/, '');
    if (rel === '/' || rel === '') rel = '/index.html';
    const filePath = join(root, rel);
    if (!filePath.startsWith(root) || !existsSync(filePath) || !statSync(filePath).isFile()) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    res.setHeader('Content-Type', MIME[extname(filePath)] ?? 'application/octet-stream');
    createReadStream(filePath).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const addr = server.address();
  return {
    url: `http://127.0.0.1:${addr.port}`,
    stop: () => new Promise((r) => server.close(() => r())),
  };
}

function allFormSlugs() {
  const out = execSync('bin/forms-as-kebab-case', { cwd: REPO_ROOT, encoding: 'utf8' });
  return out.split('\n').map((s) => s.trim()).filter(Boolean);
}

function eligibility(slug) {
  const dir = resolve(REPO_ROOT, 'forms', slug, 'front-end-with-html');
  const indexPath = join(dir, 'index.html');
  const appPath = join(dir, 'js', 'form-app.js');
  const personasPath = resolve(REPO_ROOT, 'forms', slug, 'examples', 'personas.json');
  if (!existsSync(indexPath)) return { ok: false, reason: 'no-html-front-end' };
  if (!readFileSync(indexPath, 'utf8').includes('id="submit-btn"')) return { ok: false, reason: 'no-submit-btn' };
  if (!existsSync(appPath) || !readFileSync(appPath, 'utf8').includes('__FORM_STATE__')) {
    return { ok: false, reason: 'no-form-state-contract' };
  }
  if (!existsSync(personasPath)) return { ok: false, reason: 'no-personas' };
  let personas;
  try {
    const doc = JSON.parse(readFileSync(personasPath, 'utf8'));
    personas = doc.personas.map((p) => ({ ...p, clock: p.clock ?? doc.clock, slug }));
  } catch {
    return { ok: false, reason: 'personas-unparseable' };
  }
  if (personas.some((p) => !p.state || !p.name)) return { ok: false, reason: 'invalid-persona' };
  if (personas.length === 0) return { ok: false, reason: 'no-persona-state' };
  return { ok: true, dir, personas };
}

// In-page fill routine: sets a plausible value on every still-empty
// required field it recognises, then dispatches real 'input'/'change'
// events so the app's own listeners (writePath/setPath/recomputeDerived/
// etc.) update internal state exactly as a real keystroke or click would
// — a bare DOM property assignment is invisible to a form whose
// validateForm() or engine call reads internal state rather than the
// live DOM value.
const FILL_REQUIRED_FIELDS = () => {
  function fire(el) {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  document.querySelectorAll('input[data-required], select[data-required], textarea[data-required]').forEach((el) => {
    if (!el.getClientRects().length) return;
    const tag = el.tagName.toLowerCase();
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (tag === 'select') {
      if (!el.value) {
        const opt = Array.from(el.options).find((o) => o.value !== '');
        if (opt) {
          el.value = opt.value;
          fire(el);
        }
      }
    } else if (type === 'checkbox') {
      if (!el.checked) {
        el.checked = true;
        fire(el);
      }
    } else if (type === 'radio') {
      const form = el.closest('form') ?? document;
      if (el.name && !form.querySelector(`input[name="${el.name}"]:checked`)) {
        el.checked = true;
        fire(el);
      }
    } else if (type === 'datetime-local') {
      // Supply missing transport logistics. Preserve deliberately omitted
      // signatures and clinical start times for the refusal cases.
      if (!el.value && el.id.endsWith('-departureDateTime')) {
        el.value = '2026-09-01T12:00';
        fire(el);
      }
    } else if (type === 'date') {
      if (!el.value) {
        el.value = '2026-09-01';
        fire(el);
      }
    } else if (type === 'time') {
      if (!el.value) {
        el.value = '12:00';
        fire(el);
      }
    } else if (type === 'number') {
      if (!el.value || !el.value.trim()) {
        el.value = el.min || '1';
        fire(el);
      }
    } else if (!el.value || !el.value.trim()) {
      el.value = 'E2E test value';
      fire(el);
    }
  });
  // Rarer required-radio-group conventions: a wrapping element carries
  // data-required-group/data-required-radio (not the individual radio
  // inputs), and validity is "at least one radio in this group is
  // checked" rather than a single element's own value.
  document.querySelectorAll('[data-required-group], [data-required-radio]').forEach((group) => {
    if (!group.getClientRects().length) return;
    const radios = group.querySelectorAll('input[type="radio"]');
    if (radios.length > 0 && !group.querySelector('input[type="radio"]:checked')) {
      radios[0].checked = true;
      fire(radios[0]);
    }
  });
};

// Drive one persona through the wizard on a fresh page and return
// { hardFailures, notes } (hardFailures empty = pass).
async function checkOnePersona(browser, serverUrl, persona) {
  const hardFailures = [];
  const notes = [];
  const pageErrors = [];
  const page = await browser.newPage({ locale: 'en-US', timezoneId: 'UTC' });
  const onPageError = (err) => pageErrors.push(err.message ?? String(err));
  page.on('pageerror', onPageError);
  try {
    // No back end here: refuse its requests, even if one is listening locally.
    await page.route((url) => url.origin !== new URL(serverUrl).origin, (route) => route.abort('connectionrefused'));
    // The browser runs in UTC, so a clock with no zone must too: Node would
    // otherwise read it in the host's zone, and the pins would depend on it.
    const clock = persona.clock ?? '2026-09-03T12:00:00Z';
    await page.clock.setFixedTime(new Date(/(Z|[+-]\d\d:?\d\d)$/.test(clock) ? clock : clock + 'Z'));
    await page.goto(`${serverUrl}/index.html`, { waitUntil: 'load' });
    await setWizardState(page, persona.slug, persona.state);
    await page.evaluate(FILL_REQUIRED_FIELDS);

    const submitBtn = page.locator('#submit-btn');
    if ((await submitBtn.count()) === 0) {
      hardFailures.push('no #submit-btn found after setState()');
      return { hardFailures, notes };
    }
    await submitBtn.click();
    // Wait for either submit outcome without relying on animation frames.
    const outcome = page.locator(
      '#error-summary:not([hidden]), #report:not(:empty):not(:has(> p.empty-message:only-child))',
    );
    await outcome.first().waitFor({ state: 'attached', timeout: 15000 });
    // Read the report only after any attempt to save it has finished.
    await page.locator('#save-status[data-type="info"]').waitFor({ state: 'detached', timeout: 15000 });

    if (pageErrors.length > 0) {
      hardFailures.push(`page error on submit: ${pageErrors[0]}`);
      return { hardFailures, notes };
    }

    let refusal = '';
    const errorSummary = page.locator('#error-summary');
    if ((await errorSummary.count()) > 0) {
      const hidden = await errorSummary.evaluate((el) => el.hidden);
      if (!hidden) {
        refusal = (await errorSummary.innerText()).trim() || 'empty error summary';
      }
    }

    const report = page.locator('#report');
    if ((await report.count()) > 0) {
      const text = await report.isVisible() ? await report.innerText() : '';
      const pin = pins[persona.slug]?.[persona.name];
      const problem = checkReport(persona.slug, persona, text, refusal, pin);
      if (problem) {
        hardFailures.push(problem);
        if (!refusal && text.trim()) {
          hardFailures.push('Review the visible report before updating its pin: ' + JSON.stringify(reportPin(persona, text)));
        }
      } else if (refusal) notes.push('expected refusal: ' + refusal);
    } else {
      hardFailures.push('no #report element found');
    }
  } catch (e) {
    hardFailures.push(`exception: ${e.message?.split('\n')[0] ?? e}`);
  } finally {
    page.off('pageerror', onPageError);
    await page.close();
  }
  return { hardFailures, notes };
}

async function verifyForm(browser, dir, personas) {
  const server = await serveDir(dir);
  const results = [];
  try {
    for (const persona of personas) {
      const { hardFailures, notes } = await checkOnePersona(browser, server.url, persona);
      results.push({ name: persona.name ?? '(unnamed)', hardFailures, notes });
    }
  } finally {
    await server.stop();
  }
  return results;
}

async function main() {
  const slugs = process.argv.slice(2);
  if (slugs.some((s) => !/^[a-z0-9-]+$/.test(s))) throw new Error('Invalid form name');
  const targets = slugs.length ? slugs : allFormSlugs();

  if (!targets.length) throw new Error('No forms selected');
  if (!slugs.length && Object.keys(pins).some((slug) => !targets.includes(slug))) {
    throw new Error('Obsolete browser report fixture');
  }
  const browser = await chromium.launch();
  let formsPassed = 0;
  let formsFailed = 0;
  let personasChecked = 0;
  let personasFailed = 0;
  let personasWithNotes = 0;
  const skipped = {};
  const failures = [];
  const noteLines = [];
  try {
    for (const slug of targets) {
      const elig = eligibility(slug);
      if (!elig.ok) {
        if (slugs.length || pins[slug] || !['no-submit-btn', 'no-form-state-contract', 'no-personas'].includes(elig.reason)) {
          formsFailed++;
          failures.push(slug + ': ' + elig.reason);
        }
        skipped[elig.reason] = (skipped[elig.reason] ?? 0) + 1;
        continue;
      }

      const names = new Set(elig.personas.map((p) => p.name));
      if (names.size !== elig.personas.length || Object.keys(pins[slug] ?? {}).some((name) => !names.has(name))) {
        formsFailed++;
        failures.push(slug + ': duplicate or missing browser persona');
        continue;
      }

      let results;
      try {
        results = await verifyForm(browser, elig.dir, elig.personas);
      } catch (e) {
        formsFailed++;
        failures.push(`${slug}: ERROR ${e.message?.split('\n')[0] ?? e}`);
        console.error(`  ERROR ${slug}: ${e.message?.split('\n')[0] ?? e}`);
        continue;
      }

      let formOk = true;
      for (const { name, hardFailures, notes } of results) {
        personasChecked++;
        if (hardFailures.length > 0) {
          formOk = false;
          personasFailed++;
          for (const p of hardFailures) failures.push(`${slug} / ${name}: ${p}`);
        }
        if (notes.length > 0) {
          personasWithNotes++;
          for (const n of notes) noteLines.push(`${slug} / ${name}: ${n}`);
        }
      }
      if (formOk) formsPassed++;
      else formsFailed++;
    }
  } finally {
    await browser.close();
  }

  const totalSkip = Object.values(skipped).reduce((a, b) => a + b, 0);
  console.log(
    `verify-personas: ${formsPassed} form(s) passed, ${formsFailed} failed, ` +
      `${personasChecked} persona(s) checked (${personasFailed} hard failure(s), ` +
      `${personasWithNotes} validation-blocked note(s)), ${totalSkip} SKIP`
  );
  for (const [reason, count] of Object.entries(skipped).sort()) {
    console.log(`  SKIP (${reason}): ${count}`);
  }
  if (failures.length > 0) {
    console.log('Hard failures:');
    for (const f of failures) console.log(`  ${f}`);
  }
  if (noteLines.length > 0) {
    console.log('Expected validation refusals:');
    for (const n of noteLines) console.log(`  ${n}`);
  }
  process.exit(formsFailed || !personasChecked ? 1 : 0);
}

main();
