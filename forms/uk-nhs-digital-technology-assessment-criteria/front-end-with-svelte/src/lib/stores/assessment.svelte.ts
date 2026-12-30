import { browser } from '$app/env';
import type { DtacAssessment, GradingResult } from '#lib/engine/types.js';
import { createDefaultAssessment } from '#lib/engine/defaults.js';
import { calculateGrade } from '#lib/engine/grader.js';
import { CRITERIA } from '#lib/engine/criteria.js';
import { STEPS } from '#lib/config/steps.js';

export interface ValidationErrors {
  [fieldId: string]: string;
}

/** localStorage draft key for a given assessment id (defaults to `new`). */
function storageKey(id: string): string {
  return `uk-nhs-digital-technology-assessment-criteria.front-end-with-svelte.${id || 'new'}.v1`;
}

/**
 * Svelte 5 reactive store for the DTAC assessment, with localStorage
 * persistence so an in-progress assessment survives a page reload.
 */
class AssessmentStore {
  data: DtacAssessment = $state(createDefaultAssessment());
  currentStep = $state(1);

  /**
   * True once loadForId() has found and restored a saved draft for the
   * current id -- read by RestoreBanner.svelte.
   */
  hadDraftAtLoad = $state(false);

  /**
   * The id of the assessment currently loaded (`new` for a fresh draft).
   * Starts as `''`, not `'new'`, so the wizard page's `store.id !== id`
   * guard fires loadForId() on the very first `/new` visit.
   */
  id = $state('');
  // True once loadForId() has run; guards the persistence effect so the blank
  // initial data never clobbers a saved draft.
  #loaded = false;

  errors: ValidationErrors = $state({});
  errorSummaryHidden = $state(true);
  submitted = $state(false);

  result = $derived<GradingResult>(calculateGrade(this.data));

  /** Share of criteria answered (including not-applicable). */
  percentComplete = $derived(
    Math.round(
      (CRITERIA.filter((c) => this.data.criteria[c.id] !== '').length / CRITERIA.length) * 100
    )
  );

  /** Per-step status for the Lily StepList. */
  steps = $derived(
    STEPS.map((s) => {
      const { filled, total } = countStep(this.data, s.number, s.section);
      let status: 'waiting' | 'in-progress' | 'finished' | 'error' = 'waiting';
      if (total > 0 && filled >= total) status = 'finished';
      else if (filled > 0) status = 'in-progress';
      if (Object.keys(this.errors).some((k) => k.startsWith(`step-${s.number}-`))) {
        status = 'error';
      }
      return { ...s, status, filled, total };
    })
  );

  constructor() {
    if (browser) {
      $effect.root(() => {
        $effect(() => {
          const key = storageKey(this.id);
          const snapshot = JSON.stringify(this.data);
          if (!this.#loaded) return;
          writeDraft(key, snapshot);
        });
      });
    }
  }

  /**
   * Load the assessment for `id`. A saved draft wins; otherwise the `seed`
   * is used, falling back to a blank draft. Merged in place so step
   * components bound to nested objects stay reactive.
   */
  loadForId(id: string, seed?: DtacAssessment) {
    const key = id || 'new';
    this.id = key;
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;

    const draft = readDraft(storageKey(this.id));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultAssessment(), draft ?? seed);
  }

  reset() {
    this.#loaded = true;
    replaceRecord(this.data, createDefaultAssessment());
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;
    this.hadDraftAtLoad = false;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  goto(n: number) {
    if (n >= 1 && n <= STEPS.length) this.currentStep = n;
  }

  /** Required-field checks; keyed by the HTML id of the offending control. */
  validate(): ValidationErrors {
    const e: ValidationErrors = {};
    if (!this.data.supplier.name) e['step-1-supplier-name'] = 'Enter the supplier name';
    if (!this.data.product.name) e['step-2-product-name'] = 'Enter the product name';
    if (!this.data.assessor.name) e['step-3-assessor-name'] = 'Enter the assessor name';
    if (!this.data.assessment.assessmentDate)
      e['step-3-assessment-date'] = 'Enter the assessment date';
    const fo = this.data.assessment.finalOutcome;
    if (fo && fo !== this.result.outcome && !this.data.assessment.assessorOverrideReason.trim()) {
      e['step-11-override-reason'] = 'Document the reason for overriding the computed outcome';
    }
    return e;
  }
}

function countStep(
  d: DtacAssessment,
  n: number,
  section?: string
): { filled: number; total: number } {
  if (section) {
    const items = CRITERIA.filter((c) => c.section === section);
    return {
      filled: items.filter((c) => d.criteria[c.id] !== '').length,
      total: items.length
    };
  }
  const pick: Record<number, unknown> = { 1: d.supplier, 2: d.product, 3: d.assessor };
  const obj = pick[n];
  if (!obj) return { filled: 0, total: 1 };
  let filled = 0;
  for (const v of Object.values(obj as Record<string, unknown>)) {
    if (v !== null && v !== '') filled++;
  }
  return { filled, total: 1 };
}

// Shared draft reader (bin/svelte-autosave-restore-fix).
// In the public demo (VITE_FORM_EXAMPLES_SITE=1), drafts stay in memory only.
// null means no saved record. undefined blocks autosave until explicit reset.
const demoMemoryDrafts: Record<string, string> = Object.create(null);
function readDraft(key: string): Record<string, unknown> | null | undefined {
  if (!browser) return null;
  try {
    const raw =
      import.meta.env.VITE_FORM_EXAMPLES_SITE === '1'
        ? (demoMemoryDrafts[key] ?? null)
        : localStorage.getItem(key);
    if (raw === null) return null;
    const value = JSON.parse(raw);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {
    // Keep the original entry intact if storage or parsing fails.
  }
  window.alert('Could not read the saved draft. Autosave is paused. Start over to discard it.');
  return undefined;
}

// Shared record replacement (bin/svelte-autosave-restore-fix).
// Apply partial answers to fresh defaults, never to the previous record.
function replaceRecord(target: object, defaults: object, ...layers: (object | null | undefined)[]) {
  for (const layer of layers) {
    if (layer) deepAssign(defaults, layer, false);
  }
  deepAssign(target, defaults);
}

// Preserve bound section objects, replace arrays and retire omitted fields.
function deepAssign(target: object, source: object, replace = true) {
  const dest = target as Record<string, unknown>;
  if (replace) {
    for (const key of Object.keys(dest)) {
      if (!Object.hasOwn(source, key)) delete dest[key];
    }
  }
  for (const [key, value] of Object.entries(source)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const current = dest[key];
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      current &&
      typeof current === 'object' &&
      !Array.isArray(current)
    ) {
      deepAssign(current, value, replace);
    } else {
      dest[key] = value;
    }
  }
}

export const store = new AssessmentStore();

// Shared draft writer (bin/svelte-demo-in-memory).
// Keep public demo drafts (VITE_FORM_EXAMPLES_SITE=1) in memory only.
function writeDraft(key: string, snapshot: string) {
  if (!browser) return;
  if (import.meta.env.VITE_FORM_EXAMPLES_SITE === '1') {
    demoMemoryDrafts[key] = snapshot;
  } else {
    localStorage.setItem(key, snapshot);
  }
}

function clearDraft(key: string) {
  if (!browser) return;
  delete demoMemoryDrafts[key];
  localStorage.removeItem(key);
}
