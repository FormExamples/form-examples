import { browser } from '$app/env';
import type { UrinalysisResult, GradingResult } from '#lib/engine/types.js';

const STORAGE_KEY = 'urinalysis-test-result.front-end-with-svelte.v1';

/** A blank urinalysis result with all fields at their unanswered defaults. */
export function createDefaultResult(): UrinalysisResult {
  return {
    reportingClinician: '',
    originatingRequestReference: '',
    reportStatus: '',
    performedDate: '',
    reportedDate: '',
    specimenType: '',
    specimenCondition: '',
    clinicalHistory: '',
    pregnant: false,
    leucocytes: '',
    nitrites: '',
    protein: '',
    blood: '',
    glucose: '',
    ketones: '',
    bilirubin: '',
    ph: null,
    specificGravity: null,
    redCellCount: '',
    whiteCellCount: '',
    epithelialCells: '',
    casts: '',
    organismsSeen: false,
    crystals: '',
    cultureResult: '',
    organismIsolated: '',
    colonyCountCfuMl: '',
    antibioticSensitivities: '',
    overallResultStatus: '',
    findingsNarrative: '',
    impression: '',
    reportingCategory: '',
    recommendedFollowUp: '',
    visibleHaematuria: false,
    suspectedUrosepsis: false,
    criticalOrganism: false,
    criticalResultCommunicated: false,
    reportedTo: '',
    clinicianNotes: '',
    signed: false
  };
}

/**
 * Svelte 5 reactive store for the urinalysis result, with localStorage
 * persistence so an in-progress report survives a page reload.
 */
class ResultStore {
  data = $state<UrinalysisResult>(createDefaultResult());
  result = $state<GradingResult | null>(null);
  currentStep = $state(1);

  #canSave = true;

  constructor() {
    if (browser) {
      const draft = readDraft(STORAGE_KEY);
      this.#canSave = draft !== undefined;
      replaceRecord(this.data, createDefaultResult(), draft);
      $effect.root(() => {
        $effect(() => {
          const snapshot = JSON.stringify(this.data);
          if (this.#canSave) writeDraft(STORAGE_KEY, snapshot);
        });
      });
    }
  }

  reset() {
    this.#canSave = true;
    replaceRecord(this.data, createDefaultResult());
    this.result = null;
    this.currentStep = 1;
    if (browser) {
      clearDraft(STORAGE_KEY);
    }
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

export const resultStore = new ResultStore();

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
