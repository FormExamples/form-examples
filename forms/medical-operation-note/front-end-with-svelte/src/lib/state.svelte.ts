import { browser } from '$app/env';
import type { OperationNote, GradingResult } from '#lib/engine/types.js';
import { createEmptyOperationNote } from '#lib/engine/factory.js';
import { calculateOperationGrade } from '#lib/engine/composite-grader.js';
import { STEPS, TOTAL_STEPS } from '#lib/config/steps.js';

export interface ValidationErrors {
  [fieldId: string]: string;
}

/**
 * localStorage draft key for a given operation-note id (defaults to `new`). v2: the
 * note has the same sections and names as the HTML form.
 */
function storageKey(id: string): string {
  return `medical-operation-note.front-end-with-svelte.${id || 'new'}.v2`;
}

/** A blank operation note with all fields at their unanswered defaults. */
export function createDefaultOperationNote(): OperationNote {
  return createEmptyOperationNote();
}

class OperationNoteStore {
  data: OperationNote = $state(createDefaultOperationNote());
  currentStep = $state(1);

  /**
   * The id of the record currently loaded into the store (`new`
   * for a fresh draft). Starts as `''`, not `'new'`: the wizard
   * page only calls loadForId() when `store.id !== id`, so if this
   * defaulted to the literal string `'new'` the very first visit
   * to the (very common) `/new` route would never call
   * loadForId() at all -- any saved draft for `new` would be
   * silently ignored on every fresh page load. `''` never
   * collides with a real route id.
   */
  id = $state('');

  /**
   * True once a saved draft was found for the current id/store on
   * load -- read by RestoreBanner.svelte to tell the user their
   * progress was restored rather than silently repopulating fields
   * with no explanation. Mirrors the HTML front-end's
   * window.__FORM_STATE__.hadDraftAtLoad.
   */
  hadDraftAtLoad = $state(false);
  // True once loadForId() has run for the first time. Guards the
  // persistence effect below: without it, the effect's very first
  // (immediate) run persists the *blank* initial data before
  // loadForId() ever gets a chance to read a previously-saved draft
  // from localStorage -- silently clobbering it with blank data on
  // every fresh page load.
  #loaded = false;

  /** Map of field id (HTML id) -> error message. Empty when valid. */
  errors: ValidationErrors = $state({});

  /** Whether the page-level error summary should be hidden. */
  errorSummaryHidden = $state(true);

  /** Whether the user has submitted at least once (drives the report). */
  submitted = $state(false);

  result = $derived<GradingResult>(calculateOperationGrade(this.data));

  /** Crude completeness measure for the Lily Progress bar. */
  percentComplete = $derived(estimatePercentComplete(this.data));

  /**
   * Per-step status for the Lily StepList. The "current" step is whatever
   * the user last interacted with. A step counts as "finished" once any
   * field for that step is populated; "in-progress" otherwise.
   */
  steps = $derived(
    STEPS.map((s) => {
      const filled = countStepFilled(this.data, s.number);
      let status: 'waiting' | 'in-progress' | 'finished' | 'error' = 'waiting';
      if (filled >= 3) status = 'finished';
      else if (filled > 0) status = 'in-progress';
      if (this.errors && Object.keys(this.errors).some((k) => k.startsWith(`step-${s.number}-`))) {
        status = 'error';
      }
      return { ...s, status, filled };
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
   * Load the operation note for `id` into the store. A saved draft for that id
   * (in localStorage) takes precedence; otherwise the `seed` note is used
   * (e.g. a sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that bind to `store.data.<section>`
   * stay bound to live state.
   */
  loadForId(id: string, seed?: OperationNote) {
    const key = id || 'new';
    this.id = key;
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;

    const draft = restoreNames(readDraft(storageKey(this.id)));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultOperationNote(), draft ?? seed);
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultOperationNote());
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  goto(n: number) {
    if (n >= 1 && n <= TOTAL_STEPS) this.currentStep = n;
  }

  /**
   * Required-field checks across the 12-step op-note. Each entry
   * carries the HTML `id` of the offending control so the ErrorSummary
   * can anchor-link to it.
   */
  validate(): ValidationErrors {
    const e: ValidationErrors = {};
    if (!this.data.operation.hospital) e['step-1-hospital'] = 'Enter the hospital name';
    if (!this.data.patient.givenName) e['step-2-given-name'] = 'Enter the patient given name';
    if (!this.data.patient.familyName) e['step-2-family-name'] = 'Enter the patient family name';
    if (!this.data.team.leadSurgeonName) e['step-3-lead-surgeon-name'] = 'Enter the lead surgeon';
    if (!this.data.diagnoses.procedurePerformed)
      e['step-4-procedure-performed'] = 'Document the procedure(s) actually performed';
    if (
      this.data.summary.surgeonOverrideGrade &&
      this.data.summary.surgeonOverrideGrade !== this.result.computedCompositeRisk &&
      !this.data.summary.surgeonOverrideReason.trim()
    ) {
      e['step-12-surgeon-override-reason'] =
        'Document the reason for overriding the computed composite risk';
    }
    if (!this.data.summary.electronicSignature)
      e['step-12-electronic-signature'] = 'Sign the operation note electronically';
    return e;
  }
}

function estimatePercentComplete(d: OperationNote): number {
  let filled = 0;
  let total = 0;
  for (const key of Object.keys(d) as Array<keyof OperationNote>) {
    const v = d[key];
    if (v && typeof v === 'object') {
      for (const inner of Object.values(v)) {
        total += 1;
        if (inner !== null && inner !== '' && inner !== undefined) filled += 1;
      }
    }
  }
  if (total === 0) return 0;
  return Math.round((filled / total) * 100);
}

/**
 * Approximate count of "answered" fields for a given step.
 */
function countStepFilled(d: OperationNote, stepNumber: number): number {
  const section = sectionForStep(d, stepNumber);
  if (!section) return 0;
  let n = 0;
  for (const v of Object.values(section)) {
    if (v !== null && v !== '' && v !== undefined) n += 1;
  }
  return n;
}

function sectionForStep(d: OperationNote, n: number): unknown {
  switch (n) {
    case 1:
      return d.operation;
    case 2:
      return d.patient;
    case 3:
      return d.team;
    case 4:
      return d.diagnoses;
    case 5:
      return d.anaesthesia;
    case 6:
      return d.approach;
    case 7:
      return d.findings;
    case 8:
      return d.materials;
    case 9:
      return d.drains;
    case 10:
      return d.safety;
    case 11:
      return d.postOp;
    case 12:
      return d.summary;
    default:
      return null;
  }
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

export const store = new OperationNoteStore();

// Browser name migration (bin/given-family-names).
function restoreNames<T>(value: T): T {
  if (!value || typeof value !== 'object') return value;
  const record = value as Record<string, unknown>;
  for (const [old, current] of [
    ['firstName', 'givenName'],
    ['lastName', 'familyName']
  ]) {
    if (!Object.hasOwn(record, old)) continue;
    if (!Object.hasOwn(record, current)) record[current] = record[old];
    delete record[old];
  }
  for (const child of Object.values(record)) restoreNames(child);
  return value;
}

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
