import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_LOCALE, LOCALE_OPTIONS } from '../src/lib/config/locales.js';
import { categories } from '../src/lib/data/categories.js';
import { examples } from '../src/lib/data/examples.generated.js';
import { forms } from '../src/lib/data/forms.generated.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '..', 'static', 'search');

export type SearchEntry = {
  /** Entry kind: p=page, c=category, f=form */
  k: 'p' | 'c' | 'f';
  /** Display title */
  t: string;
  /** Route or external URL */
  u: string;
  /** Form slug (optional) */
  s?: string;
  /** Short description / searchable text */
  d: string;
  /** Additional keywords (e.g. persona names) */
  w?: string;
};

const SITE_PAGES: SearchEntry[] = [
  { k: 'p', t: 'Home', u: '/', d: 'Overview of FormExamples, form categories, and repository structure.' },
  { k: 'p', t: 'Forms', u: '/forms/', d: `Browse all ${forms.length} medical and administrative form reference projects.` },
  { k: 'p', t: 'Examples', u: '/examples/', d: 'Engine-verified synthetic persona scenarios and expected grading outputs.' },
  { k: 'p', t: 'Architecture', u: '/architecture/', d: 'Spec-driven layering, SQL source of truth, and derived representations.' },
  { k: 'p', t: 'Tech stacks', u: '/tech-stacks/', d: 'PostgreSQL 19, XML+DTD, FHIR R5, Protobuf, OpenAPI 3.1, HTML, SvelteKit, and Rust Axum.' },
  { k: 'p', t: 'Compliance', u: '/compliance/', d: 'EU MDR/IVDR, UK MDR 2002, ISO/IEC/IEEE 26514, and MHRA references.' },
  { k: 'p', t: 'Get started', u: '/get-started/', d: 'Run any form locally with HTML, SvelteKit, or the Rust Axum JSON API.' }
];

function buildEntriesForLocale(_locale: string): SearchEntry[] {
  const personaKeywords = new Map<string, string>();
  for (const ex of examples) {
    const kw = ex.personas.map((p) => p.name).join(' ');
    if (kw) personaKeywords.set(ex.slug, kw);
  }

  const categoryEntries: SearchEntry[] = categories.map((cat) => ({
    k: 'c',
    t: cat.name,
    u: '/forms/',
    d: cat.examples
  }));

  const formEntries: SearchEntry[] = forms.map((f) => {
    const entry: SearchEntry = {
      k: 'f',
      t: f.title,
      s: f.slug,
      u: f.app ? `/${f.slug}/` : `https://github.com/formexamples/form-examples/tree/main/forms/${f.slug}`,
      d: f.description
    };
    const kw = personaKeywords.get(f.slug);
    if (kw) entry.w = kw;
    return entry;
  });

  return [...SITE_PAGES, ...categoryEntries, ...formEntries];
}

function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  const manifestLocales: Record<string, { path: string; count: number }> = {};

  for (const loc of LOCALE_OPTIONS) {
    const entries = buildEntriesForLocale(loc.value);
    const filename = `index.${loc.value}.json`;
    const outPath = resolve(OUT_DIR, filename);
    writeFileSync(outPath, JSON.stringify(entries), 'utf-8');
    manifestLocales[loc.value] = {
      path: `/search/${filename}`,
      count: entries.length
    };
    console.log(`Generated ${entries.length} search entries → ${outPath}`);
  }

  const manifest = {
    defaultLocale: DEFAULT_LOCALE,
    locales: manifestLocales
  };
  writeFileSync(resolve(OUT_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
}

main();
