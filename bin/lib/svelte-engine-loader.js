'use strict';
/*
 * bin/lib/svelte-engine-loader.js — load a form's Svelte scoring engine headless.
 *
 * Imports forms/<slug>/front-end-with-svelte/src/lib/engine/*.ts straight into
 * Node (26, which strips types) and merges their exports into one namespace, like
 * bin/lib/engine-loader.js does for the HTML engine. A resolver hook stands in for
 * what Vite resolves in the app: `$lib/`, `#lib/`, `.js` and extensionless paths
 * that name a .ts file, and `$app/environment`.
 */

const fs = require('fs');
const path = require('path');
const { pathToFileURL, fileURLToPath } = require('url');
const { registerHooks } = require('module');
const { discover } = require('./engine-loader.js');

const APP_ENV = 'data:text/javascript,export const browser=false;export const dev=false;export const building=false;';

// A few forms name the directory for what it does.
const ENGINE_DIRS = ['engine', 'grading', 'validator', 'checklist'];

function isFile(p) {
  return fs.existsSync(p) && fs.statSync(p).isFile();
}

registerHooks({
  resolve(spec, ctx, next) {
    if (spec === '$app/environment' || spec === '$app/env') return { url: APP_ENV, shortCircuit: true };
    if (ctx.parentURL && ctx.parentURL.startsWith('file:') && ctx.parentURL.includes('/front-end-with-svelte/')) {
      const parent = fileURLToPath(ctx.parentURL);
      let base = null;
      if (spec.startsWith('$lib/') || spec.startsWith('#lib/')) {
        base = path.join(parent.split('/src/')[0], 'src', 'lib', spec.slice(5));
      } else if (spec.startsWith('.')) {
        base = path.resolve(path.dirname(parent), spec);
      }
      if (base) {
        const found = [base.replace(/\.js$/, '.ts'), `${base}.ts`, path.join(base, 'index.ts'), base].find(isFile);
        if (found) {
          return {
            url: pathToFileURL(found).href,
            shortCircuit: true,
            format: found.endsWith('.ts') ? 'module-typescript' : undefined,
          };
        }
      }
    }
    return next(spec, ctx);
  },
});

/** Load one form's Svelte engine. Returns { ns, fns, grader, factory, flags, src } or { error }. */
async function loadSvelteEngine(repoRoot, slug) {
  const lib = path.join(repoRoot, 'forms', slug, 'front-end-with-svelte', 'src', 'lib');
  const dir = ENGINE_DIRS.map((d) => path.join(lib, d)).find((d) => fs.existsSync(d));
  if (!dir) return { error: 'no Svelte engine directory' };
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.ts') && !/\.(test|spec)\./.test(f)).sort();
  const ns = {};
  let src = '';
  for (const f of files) {
    if (/type/.test(f)) src += `${fs.readFileSync(path.join(dir, f), 'utf8')}\n`;
    try {
      const mod = await import(pathToFileURL(path.join(dir, f)).href);
      for (const k of Object.keys(mod)) if (k !== 'default') ns[k] = mod[k];
    } catch (e) {
      return { error: `${f}: ${String(e.message || e).split('\n')[0]}` };
    }
  }
  process.emit('engine-imported', 'svelte');
  const found = discover(ns);
  process.emit('engine-loaded', 'svelte');
  return { ns, src, ...found };
}

module.exports = { loadSvelteEngine };
