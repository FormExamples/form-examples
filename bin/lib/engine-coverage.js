'use strict';
/*
 * bin/lib/engine-coverage.js — record which engine lines a run of the personas uses.
 *
 * Preloaded by bin/test-engine-coverage into bin/test-personas (HTML engine) or
 * bin/test-engine-parity (Svelte engine). A line counts if it ran while the modules
 * were imported (tables and constants), or after the engine was loaded. The loader
 * calls many functions to find the grader; nothing checks those results, so lines
 * that ran only then do not count.
 *
 * Reads ENGINE_COVERAGE_SIDE (html or svelte), ENGINE_COVERAGE_SLUG and
 * ENGINE_COVERAGE_OUT; writes {file: {lines, covered, missed: [line numbers]}}.
 */

const fs = require('fs');
const path = require('path');
const { fileURLToPath } = require('url');
const { Session } = require('inspector');

const { ENGINE_COVERAGE_SIDE: SIDE, ENGINE_COVERAGE_SLUG: SLUG, ENGINE_COVERAGE_OUT: OUT } = process.env;
const FORM = path.resolve(__dirname, '..', '..', 'forms', SLUG);

const session = new Session();
session.connect();
const post = (method, params) => {
  let answer;
  session.post(method, params, (error, result) => { if (error) throw error; answer = result; });
  return answer;
};
post('Profiler.enable');
post('Profiler.startPreciseCoverage', { callCount: true, detailed: true });

// The source file behind a script. The HTML loader imports a copy of js/.
function source(url) {
  if (!url.startsWith('file:')) return null;
  const file = fileURLToPath(url);
  if (SIDE === 'html') return /[\\/]engine-loader-[^\\/]+[\\/]/.test(file) ? path.join(FORM, 'front-end-with-html', 'js', path.basename(file)) : null;
  return file.startsWith(path.join(FORM, 'front-end-with-svelte', 'src') + path.sep) ? file : null;
}

// Taking a snapshot also sets every count back to zero.
const snapshot = () => new Map(post('Profiler.takePreciseCoverage').result
  .map((s) => [source(s.url), s.functions]).filter(([file]) => file && fs.existsSync(file)));

// The lines that hold code: not blank, comment or closing punctuation.
function codeLines(text) {
  const bare = text.replace(/\/\*[\s\S]*?\*\/|(?<![:'"\x60\\])\/\/.*$/gm, (c) => c.replace(/[^\n]/g, ' '));
  const lines = [];
  let at = 0;
  bare.split('\n').forEach((line, i) => {
    if (/[\w$'"\x60]/.test(line)) {
      const start = at + line.search(/\S/);
      lines.push({ number: i + 1, start, end: at + line.trimEnd().length });
    }
    at += line.length + 1;
  });
  return lines;
}

// Ranges come outermost first, so the last one around a line decides.
function ran(lines, functions = []) {
  const counts = lines.map(() => 0);
  for (const { ranges } of functions) {
    for (const r of ranges) {
      lines.forEach((l, i) => { if (r.startOffset <= l.start && r.endOffset >= l.end) counts[i] = r.count; });
    }
  }
  return counts;
}

let imported = new Map();
process.on('engine-imported', (side) => { if (side === SIDE) imported = snapshot(); });
process.on('engine-loaded', (side) => { if (side === SIDE) snapshot(); });
process.on('exit', () => {
  const graded = snapshot();
  const files = {};
  for (const [file, functions] of imported) {
    const lines = codeLines(fs.readFileSync(file, 'utf8'));
    const before = ran(lines, functions);
    const after = ran(lines, graded.get(file));
    const missed = lines.filter((l, i) => !before[i] && !after[i]).map((l) => l.number);
    files[path.relative(FORM, file)] = { lines: lines.length, covered: lines.length - missed.length, missed };
  }
  fs.writeFileSync(OUT, JSON.stringify(files));
});
