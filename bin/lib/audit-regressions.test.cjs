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
  for (const name of ['bin/test-engine-coverage', 'bin/lib/engine-coverage.js', 'bin/lib/engineless.cjs']) {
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

test('parity compares coded advice even if nested or omitted', () => {
  for (const [key, before, after] of [
    ['action', 'refer', 'observe'],
    ['interpretation', 'normal', 'abnormal'],
    ['category', 'normal', 'large'],
    ['recommendation', 'urgent-review', 'routine-follow-up'],
  ]) {
    const nested = (value) => substance({ result: { assessment: { [key]: value } } });
    assert.deepEqual(differences(nested(before), nested(after)), ['assessment.' + key + ' differs']);
    const expected = substance({ result: { [key]: before } });
    assert.deepEqual(differences(expected, substance({ result: { [key]: after } })), [key + ' differs']);
    assert.deepEqual(differences(expected, substance({ result: {} })), [key + ': only in HTML']);
  }
});

function fixture(t, files) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'form-gates-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of files) {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
    fs.copyFileSync(path.join(root, name), path.join(dir, name));
  }
  return dir;
}

test('structural gates fail when scratch files cannot be created or no real paths are checked', (t) => {
  const dir = fixture(t, ['bin/test-tutorials']);
  const env = { ...process.env, TMPDIR: path.join(dir, 'missing'), TEST_FORM_SKIP_CARGO: '1' };
  for (const [tool, args] of [['bin/test-form', ['apgar-score']], ['bin/test-tutorials', []]]) {
    const r = spawnSync(tool, args, { cwd: root, encoding: 'utf8', env });
    assert.equal(r.status, 1, r.stderr);
    assert.doesNotMatch(r.stdout, /PASS/);
  }
  fs.mkdirSync(path.join(dir, 'docs/tutorials'), { recursive: true });
  const check = (text) => {
    fs.writeFileSync(path.join(dir, 'docs/tutorials/probe.md'), ['```sh', text, '```'].join('\n'));
    return spawnSync('sh', ['bin/test-tutorials'], { cwd: dir, encoding: 'utf8' });
  };
  assert.equal(check('bin/test-tutorials').status, 0);
  assert.equal(check('bin/test-tutorials && bin/nonexistent').status, 1);
  const empty = check('cd forms/example-scratch');
  assert.equal(empty.status, 1);
  assert.match(empty.stderr, /no tutorial references/);
});

test('structural gates distinguish a clean Axum scan from stale docs or a read failure', (t) => {
  const tool = 'bin/back-end-with-axum/generate-axum-agents.py';
  const dir = fixture(t, [tool]);
  const file = path.join(dir, 'forms/probe/back-end-with-axum/AGENTS.md');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const run = (mode) => spawnSync('python3', [tool, mode], { cwd: dir, encoding: 'utf8' });
  fs.writeFileSync(file, 'Current documentation');
  assert.equal(run('--check').status, 0);
  fs.writeFileSync(file, '/api/assessments');
  const stale = run('--check');
  assert.equal(stale.status, 1);
  assert.equal(stale.stdout.trim(), 'probe');
  assert.equal(run('--list-stale').status, 0);
  assert.equal(fs.readFileSync(file, 'utf8'), '/api/assessments');
  fs.writeFileSync(file, Buffer.from([0xff]));
  const error = run('--check');
  assert.notEqual(error.status, 0);
  assert.match(error.stderr, /UnicodeDecodeError/);
});

test('SQL validation reports the engine and persona if one real grade throws', (t) => {
  const dir = fixture(t, ['bin/test-engine-sql-values']);
  fs.mkdirSync(path.join(dir, 'forms/probe/sql'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'forms/probe/front-end-with-html'));
  fs.writeFileSync(path.join(dir, 'forms/probe/sql/01.sql'), 'CREATE TABLE probe_grade (score INTEGER);');
  fs.writeFileSync(path.join(dir, 'bin/test-engine-parity'), `
    module.exports = {
      ROOT: require('node:path').dirname(__dirname), clone: structuredClone,
      isObject: (v) => !!v && typeof v === 'object', FLAG_KEY: /flag/,
      prepareComparison: () => ({
        doc: { personas: [{name:'example'}] }, bases: [{}], cases: [{state:{}}],
        html: 'HTML', svelte: 'Svelte', toSvelte: () => ({adapted:true})
      }),
      grade: (engine, doc, c) => {
        if (engine === 'Svelte' && c.state.adapted) throw new Error('lost grade');
        return {result: {score: 1}};
      }
    };
  `);
  const r = spawnSync(process.execPath, ['bin/test-engine-sql-values', 'probe'], { cwd: dir, encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Svelte failed on example: lost grade/);
});

test('missing manifests, invalid worker counts and unmeasured selections fail', () => {
  for (const command of ['e2e/svelte-sweep.mjs', 'formexamples.github.io/scripts/build-forms.mjs']) {
    for (const n of ['0', 'oops', '0.5', '-1']) {
      const r = spawnSync(process.execPath, [command, '--jobs', n, 'apgar-score'], {cwd: root, encoding: 'utf8'});
      assert.match(r.stderr, /positive integer/);
      assert.notEqual(r.status, 0);
    }
  }
  for (const args of [['e2e/svelte-sweep.mjs'], ...['e2e/svelte-sweep.mjs', 'bin/test-personas',
    'bin/test-engine-sql-values', 'bin/test-blank-assessment'].map((name) => [name, 'typo-form-zzz'])]) {
    assert.equal(spawnSync(process.execPath, args, {cwd: root}).status, 2);
  }
});

test('blank checks reject bad selections and a scored form whose engine cannot load', (t) => {
  const dir = fixture(t, ['bin/test-blank-assessment', 'bin/lib/engineless.cjs', 'etc/single-cleared-answers.json']);
  fs.mkdirSync(path.join(dir, 'forms/probe/front-end-with-html'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'bin/lib/engine-loader.js'), "exports.loadEngine = () => ({ error: 'broken engine' });");
  const run = (...args) => spawnSync(process.execPath, ['bin/test-blank-assessment', ...args], {cwd: dir, encoding: 'utf8'});
  for (const args of [['--typo'], ['probe', 'probe'], ['../probe']]) assert.equal(run(...args).status, 2);
  const broken = run();
  assert.equal(broken.status, 1);
  assert.match(broken.stdout, /FAIL probe: broken engine/);
  assert.match(broken.stdout, /0 form\(s\) graded blank/);
});

test('organ donation examples omit an uncalculated numeric donor index', () => {
  const form = path.join(root, 'forms/organ-donation-assessment');
  const read = (name) => JSON.parse(fs.readFileSync(path.join(form, name), 'utf8'));
  const grade = read('fhir/r5/grade.json');
  const bundle = read('examples/fhir-bundle.json');
  const entry = bundle.entry.find(({ resource }) => resource.id === grade.id);
  assert.equal(grade.resourceType, 'ClinicalImpression');
  assert.match(grade.summary, /Overall Risk Level/);
  assert.doesNotMatch(grade.summary, /donor risk index/i);
  assert.equal(entry.resource.summary, grade.summary);
});

test('one cleared answer must withhold the result and raise its flag on both stacks', async () => {
  const check = require('./single-cleared-answers.cjs');
  const slug = 'organ-donation-assessment';
  const cases = require('../../etc/single-cleared-answers.json')[slug];
  assert.equal(await check(slug, cases), 42);
  const specimen = cases[0];
  const reject = (changes, pattern) => assert.rejects(check(slug, [{ ...specimen, ...changes }]), pattern);
  await reject({ persona: 'no-such-persona' }, /missing persona/);
  await reject({ required: { 'medicalHistory.typo': ['answer'] } }, /unknown section medicalHistory.typo/);
  await reject({ required: {} }, /empty single-answer case/);
  await reject({ required: { medicalHistory: ['typo'] } }, /typo is unanswered/);
  await reject({ required: { organFunction: ['alt'] } }, /organFunction.alt eligibility/);
  await reject({ set: { $: { typo: 1 } } }, /unknown input \$\.typo/);
  await reject({ before: { 'eligibility.typo': true }, after: { 'eligibility.typo': false } },
    /missing output eligibility\.typo/);
  await reject({ flag: 'missing-flag' }, /missing-flag/);
  await reject({ set: { infectiousDiseaseScreening: { hivStatus: 'pending' } } }, /before clearing/);
});

test('the route gate checks missing crates and rejects auth-only and zero registrations', (t) => {
  const dir = fixture(t, ['bin/test-axum-routes']);
  fs.writeFileSync(path.join(dir, 'forms.tsv'), 'probe\tProbe\n');
  const check = () => spawnSync('python3', ['bin/test-axum-routes'], { cwd: dir }).status;
  assert.equal(check(), 1);
  const app = path.join(dir, 'forms/probe/back-end-with-axum/src/probe/app.rs');
  fs.mkdirSync(path.dirname(app), {recursive: true});
  for (const [routes, status] of [['', 1], ['// .add_route(controllers::probe::routes())', 1],
    ['.add_route(controllers::auth::routes())', 1], ['.add_route(controllers::probe::api_routes())', 0]]) {
    fs.writeFileSync(app, '    pub fn routes() -> AppRoutes {\n        AppRoutes::new()' + routes + '\n    }');
    assert.equal(check(), status);
  }
});

test('mutation baseline fails for a missing form, lost measurement or failed prerequisite', (t) => {
  const dir = fixture(t, ['bin/mutation-test-engines']);
  fs.mkdirSync(path.join(dir, 'etc'));
  fs.mkdirSync(path.join(dir, 'forms/probe/examples'), {recursive:true});
  fs.writeFileSync(path.join(dir, 'forms/probe/examples/personas.json'), '{}');
  for (const [slug, passes, why] of [['missing', true, /missing from inventory/],
    ['probe', false, /do not pass unmutated/], ['probe', true, /no mutants measured/]]) {
    fs.writeFileSync(path.join(dir, 'etc/mutation-baseline.tsv'), slug + '\t1\t2\n');
    const r = spawnSync('python3', ['-c', `
import runpy, sys
main = runpy.run_path("bin/mutation-test-engines")["main"]
main.__globals__["run_personas"] = lambda slug: ${passes ? 'True' : 'False'}
sys.argv = ["probe", "--check-baseline"]
sys.exit(main())
    `], {cwd: dir, encoding: 'utf8'});
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, why);
  }
});

test('parity ignores changes confined to displayed wording', () => {
  const result = (description) => substance({ result: { description, category: 'normal' } });
  assert.deepEqual(differences(result('a'), result('b')), []);
});

test('a missing root document fails the repository check', (t) => {
  const dir = fixture(t, ['bin/test']);
  const shell = fs.readFileSync(path.join(dir, 'bin/test'), 'utf8')
    .replace('top="$(git rev-parse --show-toplevel)"', 'top="$PWD"');
  const r = spawnSync('sh', ['-c', shell], {cwd: dir, encoding: 'utf8'});
  assert.equal(r.status, 1);
  assert.match(r.stderr, /CITATION.cff/);
  assert.doesNotMatch(r.stdout, /test_forms/);
});

test('Pages checks the catalog, shell and assets before accepting a build', (t) => {
  const dir = fixture(t, ['formexamples.github.io/scripts/build-forms.mjs']);
  const site = path.join(dir, 'formexamples.github.io');
  const app = path.join(dir, 'forms/probe/front-end-with-svelte');
  const put = (file, content = 'fixture') => {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
  };
  put(path.join(site, 'src/lib/data/forms.generated.ts'), "export const forms = [{slug:'probe', app:true}];");
  put(path.join(site, 'build/index.html'));
  put(path.join(site, 'node_modules/pdfmake/build/pdfmake.min.js'));
  put(path.join(site, 'node_modules/pdfmake/build/vfs_fonts.js'));
  put(path.join(dir, 'pnpm'), '#!/bin/sh\nexit 0\n');
  fs.chmodSync(path.join(dir, 'pnpm'), 0o755);
  const build = () => spawnSync(process.execPath, ['scripts/build-forms.mjs'], {
    cwd: site, encoding: 'utf8', env: { ...process.env, FORMS_DIR: path.join(dir, 'forms'), PATH: dir },
  });
  assert.match(build().stderr, /vite.config.ts/);
  put(path.join(app, 'vite.config.ts'), 'VITE_FORM_EXAMPLES_SITE');
  put(path.join(app, 'build/probe/index.html'));
  assert.equal(build().status, 1);
  put(path.join(app, 'build/probe/200.html'));
  assert.equal(build().status, 1);
  put(path.join(app, 'build/_app/probe/entry.js'));
  const result = build();
  assert.equal(result.status, 0, result.stderr);
  assert.match(fs.readFileSync(path.join(site, 'build/404.html'), 'utf8'), /"probe"/);
});

test('a changed visible grade, missing flag or unexpected refusal fails browser verification', async () => {
  const {checkReport, reportPin} = await import('../../e2e/lib/report-check.mjs');
  const persona = {expected:{lowestTotal: 4, flaggedIssues: [{category:'support', priority:'medium'}]}};
  const text = 'LOWEST TOTAL 4 of 10\nFlagged issues (1)\nMEDIUM\nsupport';
  const pin = reportPin(persona, text);
  const check = (report, refusal, expected = pin) => checkReport('apgar-score', persona, report, refusal, expected);
  assert.equal(check(text), undefined);
  assert.match(check(text.replace('4', '8')), /expected lowest total 4, got 8/);
  assert.match(check(text.replace('support', 'other')), /missing flag/);
  assert.match(check(text, 'please sign'), /expected submission/);
  assert.equal(check('', 'please sign', {refusal:'please sign'}), undefined);
  assert.match(check(text, '', {refusal:'please sign'}), /got submission/);
});

test('the exporter rejects a failed click, missing TSV and header-only CSV', async () => {
  const {downloadSamples} = await import('../../e2e/lib/download-samples.mjs');
  const page = (fault) => {
    let csv;
    return {
      getByRole(_, {name}) {
        csv = name === 'Download CSV';
        return {
          count: async () => !csv && fault === 'missing' ? 0 : 1,
          click: async () => { if (fault === 'throw') throw Error('failed click'); },
        };
      },
      waitForEvent: async () => ({
        async *createReadStream() {
          yield Buffer.from(csv ? (fault === 'empty' ? 'a,b\r\n' : 'a,b\r\n1,2') : 'a\tb\r\n1\t2');
        },
      }),
    };
  };
  await assert.rejects(downloadSamples(page('throw')), /failed click/);
  await assert.rejects(downloadSamples(page('missing')), /Download TSV/);
  await assert.rejects(downloadSamples(page('empty')), /Empty/);
  assert.deepEqual(await downloadSamples(page()), {csv:'a,b\r\n1,2', tsv:'a\tb\r\n1\t2'});
});

test('clinical promotion gate requires all nine sections, concrete values and a commit SHA', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'form-promotion-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'promotion.md');
  const valid = [
    '# Clinical Promotion Record — example-form',
    '## Intended use\nUK primary care risk screening for adults aged 25–84.',
    '## Instrument version\nPublished Score v2.0 (Author et al., 2024).',
    '## Implementation status\nInputs only; no local calculation.',
    '## Independent reference cases\nChecked 12 published cases in clinical-qa/cases.json on 2026-12-30.',
    '## Clinical reviewer\nDr Jane Smith, GMC 1234567, Example Trust, signed 2026-12-30.',
    '## Instrument reuse terms\nLicensed via rights holder reference LIC-2026-01.',
    '## Release commit\n0123456789abcdef0123456789abcdef01234567',
    '## Incident owner\nClinical Safety Officer <safety@example.org>.',
    '## Backup restoration evidence\nRestored pg_dump to staging on 2026-12-29; RPO 0s, RTO 4m.',
  ].join('\n\n');
  const run = () => spawnSync('python3', ['bin/test-clinical-promotion', '--file', file], { cwd: root, encoding: 'utf8' });
  fs.writeFileSync(file, valid);
  assert.equal(run().status, 0);
  fs.writeFileSync(file, valid.replace('0123456789abcdef0123456789abcdef01234567', 'main'));
  assert.equal(run().status, 1);
  fs.writeFileSync(file, valid.replace('Dr Jane Smith', 'TBD'));
  assert.equal(run().status, 1);
  fs.writeFileSync(file, valid.replace('## Incident owner\nClinical Safety Officer <safety@example.org>.', ''));
  assert.equal(run().status, 1);
});

test('reproducible site publication uses one publisher pinned to an immutable commit SHA', () => {
  assert.equal(fs.existsSync(path.join(root, '.github/workflows/deploy-formexamples.yml')), false);
  const wf = fs.readFileSync(path.join(root, 'formexamples.github.io/.github/workflows/deploy.yml'), 'utf8');
  assert.match(wf, /ref:\s*\$\{\{\s*steps\.source_rev\.outputs\.sha\s*\}\}/);
  assert.match(wf, /REQUIRE_SOURCE_REVISION:\s*'1'/);
  assert.match(wf, /build\/build-info\.json/);
  const badRev = spawnSync(process.execPath, ['formexamples.github.io/scripts/build-forms.mjs', 'apgar-score'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, SOURCE_REVISION: 'main', REQUIRE_SOURCE_REVISION: '1' },
  });
  assert.notEqual(badRev.status, 0);
  assert.match(badRev.stderr, /40-character lowercase hex/);
});

test('client API path gate rejects undocumented front-end routes and accepts documented ones', (t) => {
  const dir = fixture(t, ['bin/test-client-api-paths']);
  const js = path.join(dir, 'forms/probe/front-end-with-html/js/api.js');
  const spec = path.join(dir, 'forms/probe/openapi/combined/openapi.yaml');
  fs.mkdirSync(path.dirname(js), { recursive: true });
  fs.mkdirSync(path.dirname(spec), { recursive: true });
  fs.writeFileSync(path.join(dir, 'forms/probe/index.md'), '# Probe\n');
  fs.writeFileSync(spec, 'openapi: 3.1.0\npaths:\n  /api/probe/dashboard/assessments: {}\n');
  const run = () => spawnSync('python3', ['bin/test-client-api-paths', 'probe'], { cwd: dir, encoding: 'utf8' });
  fs.writeFileSync(js, "export const URL = '/api/probe/dashboard/assessments';\n");
  assert.equal(run().status, 0);
  fs.writeFileSync(js, "export const URL = '/api/probe/missing/endpoint';\n");
  const bad = run();
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /undocumented API path \/api\/probe\/missing\/endpoint/);
});

test('property-based engine hygiene check rejects NaN, corrupt strings, out-of-range completeness and unknown flag priorities', () => {
  const { checkHygiene } = require('../test-engine-properties');
  assert.equal(checkHygiene({ completenessPercent: 100, flags: [{ priority: 'high' }] }), null);
  assert.match(checkHygiene({ score: Number.NaN }), /non-finite/);
  assert.match(checkHygiene({ summary: 'Score is undefined' }), /corrupt text/);
  assert.match(checkHygiene({ completenessPercent: 120 }), /out of \[0, 100\]/);
  assert.match(checkHygiene({ flags: [{ priority: 'bogus' }] }), /unknown priority/);
});

test('the jiff gate does not read a chronological_age column as the chrono crate', (t) => {
  const dir = fixture(t, ['bin/axum-chrono-to-jiff']);
  const crate = path.join(dir, 'forms/probe/back-end-with-axum');
  fs.mkdirSync(path.join(crate, 'src'), { recursive: true });
  fs.writeFileSync(path.join(crate, 'Cargo.toml'),
    'jiff = { version = "1.1", features = ["serde"] }\njiff-sqlx = { version = "1.0.0", features = ["postgres", "serde"] }\n');
  fs.writeFileSync(path.join(crate, 'Cargo.lock'), 'name = "jiff-sqlx"\n');
  const check = (source) => {
    fs.writeFileSync(path.join(crate, 'src/lib.rs'), source);
    return spawnSync('python3', ['bin/axum-chrono-to-jiff', '--check', '--all'], { cwd: dir, encoding: 'utf8' });
  };
  assert.equal(check('pub chronological_age_weeks: Option<i32>,\n').status, 0);
  assert.equal(check('use chrono::Utc;\n').status, 1);
});

test('the properties gate rejects an engine that changes its input', () => {
  const { mutates } = require('../test-engine-properties');
  const tc = { state: { answers: { a: 1 } }, options: {} };
  const engine = (grader) => ({ ns: { grade: grader }, entry: 'grade' });
  assert.equal(mutates(engine((s) => s.answers.a), null, tc), false);
  assert.equal(mutates(engine((s) => { s.answers.a = 2; }), null, tc), true);
  assert.equal(tc.state.answers.a, 1);
});

test('the properties gate rejects a low-risk band beside a high-priority flag', () => {
  const { lowBandBesideHighFlag } = require('../test-engine-properties');
  const high = [{ id: 'F-1', priority: 'high' }];
  assert.match(lowBandBesideHighFlag({ result: { riskBand: 'low-risk' }, flags: high }), /F-1/);
  assert.match(lowBandBesideHighFlag({ result: { band: 'low', flaggedIssues: high } }), /F-1/);
  assert.equal(lowBandBesideHighFlag({ result: { riskBand: 'high-risk' }, flags: high }), null);
  assert.equal(lowBandBesideHighFlag({ result: { riskBand: 'low-function-dependent' }, flags: high }), null);
  assert.equal(lowBandBesideHighFlag({ result: { riskBand: 'low' }, flags: [{ priority: 'low' }] }), null);
});

test('local gates leave PostgreSQL alone until a server is named', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'form-gates-db-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const log = path.join(dir, 'calls');
  for (const name of ['cargo', 'pg_isready', 'psql']) {
    fs.writeFileSync(path.join(dir, name), '#!/bin/sh\necho "' + name + ' $DB_URL" >> "' + log + '"\n', { mode: 0o755 });
  }
  const env = { ...process.env, PATH: dir + path.delimiter + process.env.PATH };
  for (const name of ['DB_URL', 'PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'TEST_FORM_SKIP_CARGO']) delete env[name];
  const run = (tool, args, extra) => {
    fs.rmSync(log, { force: true });
    const r = spawnSync(tool, args, { cwd: root, encoding: 'utf8', env: { ...env, ...extra } });
    return { ...r, calls: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : '' };
  };

  const unnamed = run('bin/test-form', ['apgar-score'], {});
  assert.equal(unnamed.status, 0, unnamed.stderr);
  assert.equal(unnamed.calls, '');
  assert.match(unnamed.stderr, /skipping cargo test/);

  const named = run('bin/test-form', ['apgar-score'], { PGPORT: '5433' });
  assert.equal(named.status, 0, named.stderr);
  assert.match(named.calls, /cargo postgres:\/\/postgres@localhost:5433\/apgar_score_test\n/);

  const checks = run('bin/axum-fixture-checks', ['--check', 'apgar-score'], {});
  assert.notEqual(checks.status, 0);
  assert.match(checks.stderr, /PGPORT/);
  assert.equal(checks.calls, '');
});
