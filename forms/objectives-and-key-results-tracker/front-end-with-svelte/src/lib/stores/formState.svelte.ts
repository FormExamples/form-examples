import { browser } from '$app/env';
import type { ObjectiveAssessment, RawScores, KeyResult, GradeResult } from '$engine/types';

/** localStorage draft key for a given objective id (defaults to `new`). */
function storageKey(id: string): string {
  return `objectives-and-key-results-tracker.front-end-with-svelte.${id || 'new'}.v1`;
}

const blankScores: RawScores = {
  progressPercent: null,
  confidenceDecile: null,
  stretchTier: null,
  alignmentGrade: null,
  impactTier: null,
  smartQuality: null,
  paceDeviationPercent: null
};

/** A blank Key Result at the given 1-indexed position. */
export function blankKeyResult(position: number): KeyResult {
  return {
    position,
    title: '',
    krType: '',
    startValue: null,
    currentValue: null,
    targetValue: null,
    milestonesJson: null,
    binaryDone: null,
    progressFraction: null
  };
}

/** The complete OKR tracker questionnaire response. */
export interface FormData {
  reporter: { name: string; email: string; role: string };
  cycle: {
    level: 'individual' | 'team' | 'department' | 'company' | '';
    cycle: 'monthly' | 'quarterly' | 'half-yearly' | 'annual' | 'custom' | '';
    cycleStartDate: string;
    cycleEndDate: string;
  };
  objective: {
    obj_title: string;
    obj_long_description: string;
    strategic_theme: string;
    parent_objective_id: string;
  };
  participants: { dri: string; contributors: string; reviewers: string; stakeholders: string };
  alignment: { sa_parent_summary: string; sa_business_value_statement: string };
  keyResults: KeyResult[];
  initiatives: { in_initiatives: string; in_supporting_links: string };
  risks: {
    rk_known_risks: string;
    rk_dependencies: string;
    rk_blockers: string;
    rk_mitigation_plans: string;
  };
  checkIn: { narrative: string; since_last_changes: string; blockers: string; asks: string };
  forecast: { fc_expected_end_state: string; fc_residual_risk: string };
  scores: RawScores;
  signature: { signed_by: string; override_reason: string; recommendation: string };
}

/** A blank OKR tracker form with every field at its unanswered default. */
export function createDefaultFormState(): FormData {
  return {
    reporter: { name: '', email: '', role: '' },
    cycle: { level: '', cycle: '', cycleStartDate: '', cycleEndDate: '' },
    objective: {
      obj_title: '',
      obj_long_description: '',
      strategic_theme: '',
      parent_objective_id: ''
    },
    participants: { dri: '', contributors: '', reviewers: '', stakeholders: '' },
    alignment: { sa_parent_summary: '', sa_business_value_statement: '' },
    keyResults: [blankKeyResult(1)],
    initiatives: { in_initiatives: '', in_supporting_links: '' },
    risks: { rk_known_risks: '', rk_dependencies: '', rk_blockers: '', rk_mitigation_plans: '' },
    checkIn: { narrative: '', since_last_changes: '', blockers: '', asks: '' },
    forecast: { fc_expected_end_state: '', fc_residual_risk: '' },
    scores: { ...blankScores },
    signature: { signed_by: '', override_reason: '', recommendation: '' }
  };
}

/**
 * Svelte 5 reactive store for the OKR tracker, with localStorage persistence so
 * an in-progress objective survives a page reload. Drafts are keyed by objective
 * id so each record edits independently.
 */
class FormState {
  data = $state<FormData>(createDefaultFormState());
  result = $state<GradeResult | null>(null);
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
   * Load the objective for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` objective is used (e.g.
   * a sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather than
   * reassigned, so step components that captured a section reference (e.g.
   * `const d = formState.data.objective`) stay bound to live state.
   */
  loadForId(id: string, seed?: FormData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.currentStep = 1;

    const draft = readDraft(storageKey(this.id));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultFormState(), draft ?? seed);
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultFormState());
    this.result = null;
    this.currentStep = 1;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  addKr() {
    if (this.data.keyResults.length < 5) {
      this.data.keyResults.push(blankKeyResult(this.data.keyResults.length + 1));
    }
  }

  removeKr(i: number) {
    this.data.keyResults.splice(i, 1);
    this.data.keyResults.forEach((k, idx) => (k.position = idx + 1));
  }

  buildAssessment(): ObjectiveAssessment {
    const d = this.data;
    return {
      scores: d.scores,
      keyResults: d.keyResults,
      context: {
        level: d.cycle.level,
        parentObjectiveId: d.objective.parent_objective_id || null,
        parentObjectiveStatus: null,
        driPresent: !!d.participants.dri,
        cycleStartDate: d.cycle.cycleStartDate || null,
        cycleEndDate: d.cycle.cycleEndDate || null,
        checkedInAt: d.checkIn.narrative ? new Date().toISOString() : null,
        previousConfidenceDecile: null
      },
      now: new Date().toISOString()
    };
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

export const formState = new FormState();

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
