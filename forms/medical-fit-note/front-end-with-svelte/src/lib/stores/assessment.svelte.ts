import { browser } from '$app/env';
import type { FitNoteAssessment } from '#lib/engine/types.js';
import { createDefaultAssessment } from '#lib/engine/defaults.js';
import { gradeFitNote } from '#lib/engine/fit-note-grader.js';
import { saveFitNote } from '#lib/api/index.js';
import { STEPS, TOTAL_STEPS, type StepDef } from '#lib/config/steps.js';

export interface ValidationErrors {
  [fieldId: string]: string;
}

const STORAGE_BASE = 'medical-fit-note.front-end-with-svelte';

/**
 * localStorage draft key for a given fit-note id. The blank `new` draft uses
 * the form-wide key `medical-fit-note.front-end-with-svelte.v1`; any other id
 * gets its own `….<id>.v1` draft.
 */
function storageKey(id: string): string {
  return !id || id === 'new' ? `${STORAGE_BASE}.v1` : `${STORAGE_BASE}.${id}.v1`;
}

function isAnswered(v: unknown): boolean {
  return v !== null && v !== undefined && v !== '';
}

function stepCounts(d: FitNoteAssessment, def: StepDef) {
  const total = def.any ? 1 : def.fields.length;
  const answered = def.any
    ? def.fields.some((f) => isAnswered(d[f]))
      ? 1
      : 0
    : def.fields.filter((f) => isAnswered(d[f])).length;
  return { answered, total };
}

/**
 * Svelte 5 reactive store for the fit-note wizard, with localStorage
 * persistence so a partial fill survives a page reload. Drafts are keyed by
 * fit-note id so each record edits independently.
 */
class AssessmentStore {
  data: FitNoteAssessment = $state(createDefaultAssessment());
  currentStep = $state(1);

  /**
   * The id of the record currently loaded (`new` for a fresh draft). Starts
   * as `''`, not `'new'`, so the wizard's first `loadForId('new')` always runs
   * and picks up a saved draft.
   */
  id = $state('');

  /** Map of field id (HTML id) -> error message. Empty when valid. */
  errors: ValidationErrors = $state({});
  errorSummaryHidden = $state(true);

  /** Whether the user has submitted at least once (drives the report). */
  submitted = $state(false);

  /** True once a saved draft was found on load (read by the restore banner). */
  hadDraftAtLoad = $state(false);

  result = $derived(gradeFitNote(this.data));

  /** Back-end save state after a submit (the report is computed locally regardless). */
  saveState: 'idle' | 'saving' | 'saved' | 'error' = $state('idle');
  /** Human-readable outcome of the last save attempt. */
  saveMessage = $state('');

  /**
   * Save the current fit note to the back-end API. Never throws: a failure is
   * recorded in `saveState` / `saveMessage` and the local report and draft are
   * kept as they are.
   */
  async save() {
    this.saveState = 'saving';
    this.saveMessage = 'Saving to the back-end…';
    try {
      const saved = await saveFitNote($state.snapshot(this.data), $state.snapshot(this.result));
      this.saveState = 'saved';
      this.saveMessage = `Saved fit note ${saved.noteId} (status: ${saved.status}).`;
    } catch (err) {
      this.saveState = 'error';
      this.saveMessage = `Not saved to the back-end (the report is computed locally and your draft is kept): ${
        err instanceof Error ? err.message : 'request failed'
      }`;
    }
  }

  /** Answered / total tracked fields, as a percentage, for the Progress bar. */
  percentComplete = $derived.by(() => {
    let answered = 0;
    let total = 0;
    for (const def of STEPS) {
      const c = stepCounts(this.data, def);
      answered += c.answered;
      total += c.total;
    }
    return total === 0 ? 0 : Math.round((answered / total) * 100);
  });

  /** Per-step status for the Lily StepList. */
  steps = $derived(
    STEPS.map((s) => {
      const { answered, total } = stepCounts(this.data, s);
      let status: 'waiting' | 'in-progress' | 'finished' | 'error' = 'waiting';
      if (total > 0 && answered >= total) status = 'finished';
      else if (answered > 0) status = 'in-progress';
      if (Object.keys(this.errors).some((k) => k.startsWith(`step-${s.number}-`))) {
        status = 'error';
      }
      return { ...s, status, filled: answered, total };
    })
  );

  // True once loadForId() has run. Guards the persistence effect so its first
  // run cannot overwrite a saved draft with blank data.
  #loaded = false;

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
   * Load the fit note for `id`. A saved draft wins; otherwise `seed` (a
   * sample for an existing id), then a blank draft. Merges in place so step
   * components bound to store.data stay reactive.
   */
  loadForId(id: string, seed?: FitNoteAssessment) {
    const key = id || 'new';
    this.id = key;
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;
    this.saveState = 'idle';
    this.saveMessage = '';

    const draft = readDraft(storageKey(this.id));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultAssessment(), draft ?? seed);
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultAssessment());
    this.currentStep = 1;
    this.errors = {};
    this.errorSummaryHidden = true;
    this.submitted = false;
    this.saveState = 'idle';
    this.saveMessage = '';
    if (browser) {
      try {
        clearDraft(storageKey(this.id));
      } catch {
        // Ignore.
      }
    }
  }

  goto(n: number) {
    if (n >= 1 && n <= TOTAL_STEPS) this.currentStep = n;
  }

  /**
   * Only what the form cannot be sensibly graded without is required; every
   * other gap is the engine's job to report as a fired rule. Keys are the
   * HTML ids of the offending controls so the ErrorSummary can link to them.
   */
  validate(): ValidationErrors {
    const e: ValidationErrors = {};
    if (!this.data.employeeName.trim()) e['step-1-employee-name'] = 'Employee name is required';
    return e;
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
