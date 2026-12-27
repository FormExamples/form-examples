import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(HERE, '..', '..');

/**
 * The list of form slugs the current run should exercise.
 *
 * `FORMS` env var (space- or comma-separated) narrows the run; otherwise every
 * form slug from bin/forms-as-kebab-case is used. Require distinct slugs
 * whose HTML front-end actually exists on disk.
 */
export function formSlugs(): string[] {
  const fromEnv = (process.env.FORMS ?? '').trim();
  let slugs: string[];
  if (process.env.FORMS !== undefined) {
    slugs = fromEnv.split(/[\s,]+/).filter(Boolean);
  } else {
    const out = execSync('bin/forms-as-kebab-case', {
      cwd: REPO_ROOT,
      encoding: 'utf8',
    });
    slugs = out.split('\n').map((s) => s.trim()).filter(Boolean);
  }
  if (!slugs.length || new Set(slugs).size !== slugs.length) throw new Error('Expected distinct form slugs');
  for (const slug of slugs) {
    if (!/^[a-z0-9-]+$/.test(slug) || !existsSync(resolve(REPO_ROOT, 'forms', slug, 'front-end-with-html', 'index.html'))) {
      throw new Error('Unknown HTML form: ' + slug);
    }
  }
  return slugs;
}

export function htmlDir(slug: string): string {
  return resolve(REPO_ROOT, 'forms', slug, 'front-end-with-html');
}

export function svelteDir(slug: string): string {
  return resolve(REPO_ROOT, 'forms', slug, 'front-end-with-svelte');
}
