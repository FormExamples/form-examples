import { browser } from '$app/env';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';

/** localStorage draft key for a given ADRT id (defaults to `new`). */
function storageKey(id: string): string {
  return `advance-decision-to-refuse-treatment.front-end-with-svelte.${id || 'new'}.v1`;
}

/** A blank ADRT with all fields at their unanswered defaults. */
export function createDefaultAssessment(): AssessmentData {
  return {
    personalInformation: {
      fullLegalName: '',
      dateOfBirth: '',
      nhsNumber: '',
      address: '',
      postcode: '',
      telephone: '',
      email: '',
      gpName: '',
      gpPractice: '',
      gpAddress: '',
      gpTelephone: ''
    },
    capacityDeclaration: {
      confirmsCapacity: '',
      understandsConsequences: '',
      noUndueInfluence: '',
      professionalCapacityAssessment: '',
      assessedByName: '',
      assessedByRole: '',
      assessmentDate: '',
      assessmentDetails: ''
    },
    circumstances: {
      specificCircumstances: '',
      medicalConditions: '',
      situationsDescription: ''
    },
    treatmentsRefusedGeneral: {
      antibiotics: { treatment: 'Antibiotics', refused: '', specification: '' },
      bloodTransfusion: { treatment: 'Blood Transfusion', refused: '', specification: '' },
      ivFluids: { treatment: 'IV Fluids', refused: '', specification: '' },
      tubeFeeding: { treatment: 'Tube Feeding', refused: '', specification: '' },
      dialysis: { treatment: 'Dialysis', refused: '', specification: '' },
      ventilation: { treatment: 'Ventilation', refused: '', specification: '' },
      otherTreatments: []
    },
    treatmentsRefusedLifeSustaining: {
      cpr: { treatment: 'CPR', refused: '', evenIfLifeAtRisk: '', specification: '' },
      mechanicalVentilation: {
        treatment: 'Mechanical Ventilation',
        refused: '',
        evenIfLifeAtRisk: '',
        specification: ''
      },
      artificialNutritionHydration: {
        treatment: 'Artificial Nutrition/Hydration',
        refused: '',
        evenIfLifeAtRisk: '',
        specification: ''
      },
      otherLifeSustaining: []
    },
    exceptionsConditions: {
      hasExceptions: '',
      exceptionsDescription: '',
      hasTimeLimitations: '',
      timeLimitationsDescription: '',
      invalidatingConditions: ''
    },
    otherWishes: {
      preferredCareSetting: '',
      comfortMeasures: '',
      spiritualReligiousWishes: '',
      otherPreferences: ''
    },
    lastingPowerOfAttorney: {
      hasLPA: '',
      lpaType: '',
      lpaRegistered: '',
      lpaRegistrationDate: '',
      doneeNames: '',
      relationshipBetweenADRTAndLPA: ''
    },
    healthcareProfessionalReview: {
      reviewedByClinicianName: '',
      reviewedByClinicianRole: '',
      reviewDate: '',
      clinicalOpinionOnCapacity: '',
      anyConcerns: '',
      concernsDetails: ''
    },
    legalSignatures: {
      patientSignature: '',
      patientStatementOfUnderstanding: '',
      patientSignatureDate: '',
      witnessSignature: '',
      witnessName: '',
      witnessAddress: '',
      witnessSignatureDate: '',
      lifeSustainingWrittenStatement: '',
      lifeSustainingStatementText: '',
      lifeSustainingSignature: '',
      lifeSustainingWitnessSignature: '',
      lifeSustainingWitnessName: '',
      lifeSustainingWitnessAddress: ''
    }
  };
}

/**
 * Svelte 5 reactive store for the ADRT, with localStorage persistence so an
 * in-progress document survives a page reload. Drafts are keyed by id so each
 * record edits independently.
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
   * Load the ADRT for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` document is used
   * (e.g. a sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that captured a section reference
   * (e.g. `const d = assessment.data.personalInformation`) stay bound to live
   * state.
   */
  loadForId(id: string, seed?: AssessmentData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.currentStep = 1;

    const draft = readDraft(storageKey(this.id));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultAssessment(), draft ?? seed);
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultAssessment());
    this.result = null;
    this.currentStep = 1;
    if (browser) {
      clearDraft(storageKey(this.id));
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

export const assessment = new AssessmentStore();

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
