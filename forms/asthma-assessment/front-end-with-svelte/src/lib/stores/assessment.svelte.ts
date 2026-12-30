import { browser } from '$app/env';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';

/** localStorage draft key for a given assessment id (defaults to `new`). */
function storageKey(id: string): string {
  return `asthma-assessment.front-end-with-svelte.${id || 'new'}.v1`;
}

/** A blank asthma assessment with all fields at their unanswered defaults. */
export function createDefaultAssessment(): AssessmentData {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      weight: null,
      height: null,
      bmi: null
    },
    symptomFrequency: {
      daytimeSymptoms: '',
      nighttimeAwakening: '',
      rescueInhalerUse: '',
      activityLimitation: '',
      selfRatedControl: ''
    },
    lungFunction: {
      fev1Percent: null,
      fev1Fvc: null,
      peakFlowBest: null,
      peakFlowCurrent: null,
      peakFlowPercent: null,
      spirometryDate: '',
      spirometryNotes: ''
    },
    triggers: {
      allergens: '',
      allergenDetails: '',
      exercise: '',
      weather: '',
      weatherDetails: '',
      occupational: '',
      occupationalDetails: '',
      infections: '',
      smoke: '',
      stress: '',
      medications: '',
      medicationDetails: '',
      otherTriggers: ''
    },
    currentMedications: {
      controllerMedications: [],
      rescueInhalers: [],
      biologics: [],
      oralSteroids: '',
      oralSteroidDetails: '',
      inhalerTechniqueReviewed: '',
      medicationAdherence: ''
    },
    allergies: {
      drugAllergies: [],
      environmentalAllergies: [],
      allergyTestingDone: '',
      allergyTestResults: ''
    },
    exacerbationHistory: {
      exacerbationsLastYear: null,
      edVisitsLastYear: null,
      hospitalisationsLastYear: null,
      icuAdmissions: '',
      icuAdmissionCount: null,
      intubationHistory: '',
      oralSteroidCoursesLastYear: null,
      lastExacerbationDate: ''
    },
    comorbidities: {
      allergicRhinitis: '',
      sinusitis: '',
      nasalPolyps: '',
      gord: '',
      obesity: '',
      anxiety: '',
      depression: '',
      eczema: '',
      sleepApnoea: '',
      vocalCordDysfunction: '',
      otherComorbidities: ''
    },
    socialHistory: {
      smoking: '',
      smokingPackYears: null,
      vaping: '',
      occupationalExposures: '',
      occupationalExposureDetails: '',
      homeEnvironment: '',
      pets: '',
      petDetails: '',
      carpetInBedroom: '',
      moldExposure: ''
    }
  };
}

/**
 * Svelte 5 reactive store for the asthma assessment, with localStorage
 * persistence keyed by assessment id so each record edits independently.
 */
class AssessmentStore {
  data = $state<AssessmentData>(createDefaultAssessment());
  result = $state<GradingResult | null>(null);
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
   * Load the assessment for `id`. A saved draft wins; otherwise `seed` or a
   * blank draft. Merged in place (nested identities preserved) so step
   * components that captured a section reference stay bound.
   */
  loadForId(id: string, seed?: AssessmentData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.currentStep = 1;

    const draft = restoreNames(readDraft(storageKey(this.id)));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultAssessment(), draft ?? seed);
  }

  importData(raw: Record<string, unknown>) {
    if (
      !raw.demographics ||
      typeof raw.demographics !== 'object' ||
      Array.isArray(raw.demographics)
    ) {
      throw new Error('Missing demographics');
    }
    restoreNames(raw);
    const defaults = createDefaultAssessment();
    for (const [section, fields] of Object.entries(defaults)) {
      if (!Object.hasOwn(raw, section)) continue;
      const value = raw[section];
      if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(section);
      for (const [key, item] of Object.entries(value)) {
        const initial = (fields as Record<string, unknown>)[key];
        if (Array.isArray(initial) && !Array.isArray(item)) throw new Error(key);
        if (typeof initial === 'string' && typeof item !== 'string') throw new Error(key);
      }
    }
    replaceRecord(this.data, defaults, raw);
    this.hadDraftAtLoad = false;
    this.result = null;
    this.currentStep = 1;
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultAssessment());
    this.result = null;
    this.currentStep = 1;
    if (browser) clearDraft(storageKey(this.id));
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

export const assessment = new AssessmentStore();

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
