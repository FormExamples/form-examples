'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const { stripTypeScriptTypes } = require('node:module');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { differences, substance } = require('../test-engine-parity');

const root = path.resolve(__dirname, '../..');

test('a missing grade field differs from a renamed, empty or null field', () => {
  const normalize = (result) => substance({ result: { complete: true, ...result } });
  const original = normalize({ summaryBand: null });
  assert.deepEqual(differences(original, normalize({})), ['summaryBand: only in HTML']);
  assert.deepEqual(differences(original, normalize({ otherBand: null })), [
    'summaryBand: only in HTML', 'otherBand: only in Svelte',
  ]);
  assert.deepEqual(differences(original, normalize({ summaryBand: '' })), ['summaryBand differs']);
});

test('coverage rejects a new form with no cases and a child that writes coverage before failing', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'form-coverage-test-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const slug = 'coverage-probe';
  const form = path.join(dir, 'forms', slug);
  fs.mkdirSync(path.join(form, 'front-end-with-html'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'bin/lib'), { recursive: true });
  for (const name of ['bin/test-engine-coverage', 'bin/lib/engine-coverage.js']) {
    fs.copyFileSync(path.join(root, name), path.join(dir, name));
  }
  const check = () => spawnSync(process.execPath, ['bin/test-engine-coverage', '--check-baseline', '--jobs', '1'],
    { cwd: dir, encoding: 'utf8' });
  const empty = check();
  assert.equal(empty.status, 1);
  assert.match(empty.stdout, /no html scoring coverage/);

  fs.mkdirSync(path.join(form, 'examples'));
  fs.writeFileSync(path.join(form, 'examples/personas.json'), '{}');
  for (const name of ['test-personas', 'test-engine-parity']) {
    // Simulate the profiler's exit hook writing a complete measurement.
    fs.writeFileSync(path.join(dir, 'bin', name), `
      process.on('exit', () => require('node:fs').writeFileSync(process.env.ENGINE_COVERAGE_OUT,
        JSON.stringify({'engine/grader.js': {covered: 1, lines: 1}})));
    `);
  }
  assert.equal(check().status, 0);
  fs.appendFileSync(path.join(dir, 'bin/test-personas'), 'process.exitCode = 1;');
  const bad = check();
  assert.equal(bad.status, 1);
  assert.match(bad.stdout, /html engine could not be measured/);
});

for (const failedFile of ['pdfmake.min.js', 'vfs_fonts.js']) {
  test(`concurrent PDF downloads share requests and retry a failed ${failedFile}`, async () => {
    const source = fs.readFileSync(path.join(root,
      'forms/apgar-score/front-end-with-svelte/src/lib/report/pdf-client.ts'), 'utf8');
    const loader = stripTypeScriptTypes(source.slice(source.indexOf('async function loadPdfMake')))
      .replace('import.meta.env.VITE_FORM_EXAMPLES_SITE', "'1'");
    const requests = [];
    let failed;
    const document = {
      createElement: () => ({ remove() { this.removed = true; } }),
      head: {
        append(script) {
          requests.push(path.basename(script.src));
          queueMicrotask(() => {
            if (!failed && script.src.endsWith(failedFile)) {
              failed = script;
              script.onerror();
            } else script.onload();
          });
        },
      },
    };
    const pdfMake = {};
    const load = vm.runInNewContext(loader + '\nloadPdfMake', { document, window: { pdfMake } });
    const results = await Promise.allSettled([load(), load()]);
    assert(results.every((r) => r.status === 'rejected'));
    assert.equal(failed.removed, true);
    assert.equal(await load(), pdfMake);
    assert.equal(await load(), pdfMake);
    assert.deepEqual(requests, failedFile === 'pdfmake.min.js'
      ? ['pdfmake.min.js', 'pdfmake.min.js', 'vfs_fonts.js']
      : ['pdfmake.min.js', 'vfs_fonts.js', 'vfs_fonts.js']);
  });
}
