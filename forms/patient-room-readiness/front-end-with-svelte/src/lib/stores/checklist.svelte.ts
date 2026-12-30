import { browser } from '$app/env';
import type { PatientRoomReadinessChecklist, ReadinessSummary } from '#lib/engine/types.js';
import { createEmptyChecklist } from '#lib/engine/factory.js';
import { summariseReadiness } from '#lib/engine/summary.js';
import { STEPS, TOTAL_STEPS } from '#lib/config/steps.js';

export interface ValidationErrors {
  [fieldId: string]: string;
}

/** localStorage draft key for a given checklist id (defaults to `new`). */
function storageKey(id: string): string {
  return `patient-room-readiness.front-end-with-svelte.${id || 'new'}.v1`;
}

/** A blank room-readiness checklist with all fields at their unanswered defaults. */
export function createDefaultAssessment(): PatientRoomReadinessChecklist {
  return createEmptyChecklist();
}

/**
 * Svelte 5 reactive store for the room-readiness checklist, with
 * localStorage persistence so an in-progress inspection survives a page
 * reload. Drafts are keyed by checklist id so each record edits
 * independently.
 */
class ChecklistStore {
  data: PatientRoomReadinessChecklist = $state(createEmptyChecklist());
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

  /** Map of field id (HTML id) -> error message. Empty when valid. */
  errors: ValidationErrors = $state({});

  /** Whether the page-level error summary should be hidden. */
  errorSummaryHidden = $state(true);

  /** Whether the user has submitted at least once (drives the report). */
  submitted = $state(false);

  /** The live tally (checked / unchecked), recomputed from `data` on every change. */
  result = $derived<ReadinessSummary>(summariseReadiness(this.data));

  /** Completeness of the location + inspector + inspection metadata fields (6 total). */
  percentComplete = $derived(estimatePercentComplete(this.data));

  /** Per-step status for the Lily StepList. */
  steps = $derived(
    STEPS.map((s) => {
      let status: 'waiting' | 'in-progress' | 'finished' | 'error' = 'waiting';
      if (s.slug === 'location') {
        const { buildingNameOrNumber, roomNameOrNumber } = this.data.location;
        if (buildingNameOrNumber && roomNameOrNumber) status = 'finished';
        else if (buildingNameOrNumber || roomNameOrNumber) status = 'in-progress';
      } else if (s.slug === 'checklist') {
        const { checkedCount, totalCount } = this.result;
        if (checkedCount === 0) status = 'waiting';
        else if (checkedCount === totalCount) status = 'finished';
        else status = 'in-progress';
      } else if (s.slug === 'inspector') {
        const { name, email } = this.data.inspector;
        const { date, time } = this.data.inspection;
        const filled = [name, email, date, time].filter(Boolean).length;
        if (filled === 4) status = 'finished';
        else if (filled > 0) status = 'in-progress';
      }
      if (this.errors && Object.keys(this.errors).some((k) => k.startsWith(`step-${s.number}-`))) {
        status = 'error';
      }
      return { ...s, status };
    })
  );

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
   * Load the checklist for `id` into the store. A saved draft for that id
   * (in localStorage) takes precedence; otherwise the `seed` checklist is
   * used (e.g. a sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that bound to a section reference
   * (e.g. `bind:value={store.data.location.buildingNameOrNumber}`) stay
   * bound to live state.
   */
  loadForId(id: string, seed?: PatientRoomReadinessChecklist) {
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
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultAssessment());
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
   * Minimal required-field validation: location and inspector identification.
   * The checklist itself has no required minimum — an inspector may
   * legitimately submit with some checkpoints unchecked (that is the whole
   * point of the report, flagging what still needs attention).
   */
  validate(): ValidationErrors {
    const e: ValidationErrors = {};
    if (!this.data.location.buildingNameOrNumber)
      e['step-1-building-name-or-number'] = 'Enter the building name or number';
    if (!this.data.location.roomNameOrNumber)
      e['step-1-room-name-or-number'] = 'Enter the room name or number';
    if (!this.data.inspector.name) e['step-3-inspector-name'] = 'Enter the inspector name';
    return e;
  }
}

function estimatePercentComplete(d: PatientRoomReadinessChecklist): number {
  const tracked = [
    d.location.buildingNameOrNumber,
    d.location.roomNameOrNumber,
    d.inspector.name,
    d.inspector.email,
    d.inspection.date,
    d.inspection.time
  ];
  const filled = tracked.filter((v) => v !== null && v !== undefined && v !== '').length;
  return Math.round((filled / tracked.length) * 100);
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

/** The id-keyed reactive checklist store. */
export const checklist = new ChecklistStore();

/** Back-compat alias — step components import `store`. */
export const store = checklist;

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
