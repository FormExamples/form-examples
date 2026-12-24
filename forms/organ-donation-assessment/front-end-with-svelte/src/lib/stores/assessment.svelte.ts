import { browser } from '$app/env';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';

/** localStorage draft key for a given assessment id (defaults to `new`). */
function storageKey(id: string): string {
  return `organ-donation-assessment.front-end-with-svelte.${id || 'new'}.v1`;
}

/** A blank organ donation assessment with all fields at their unanswered defaults. */
export function createDefaultAssessment(): AssessmentData {
  return {
    demographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      sex: '',
      weight: null,
      height: null,
      bmi: null,
      ethnicity: ''
    },
    donorTypeRegistration: {
      donorType: '',
      registeredOnDonorRegister: '',
      registryName: '',
      registrationDate: '',
      recipientRelationship: '',
      recipientName: '',
      previousDonation: '',
      previousDonationDetails: '',
      intendedOrgans: ''
    },
    medicalHistory: {
      hasMalignancy: '',
      malignancyDetails: '',
      hasCnsMalignancy: '',
      hasAutoimmuneDisease: '',
      autoimmuneDetails: '',
      hasDiabetes: '',
      diabetesDetails: '',
      hasHypertension: '',
      hypertensionDetails: '',
      hasCardiovascularDisease: '',
      cardiovascularDetails: '',
      hasActiveInfection: '',
      activeInfectionDetails: '',
      hasUncontrolledSepsis: '',
      hasCjdRisk: '',
      cjdDetails: '',
      ivDrugUseHistory: '',
      currentMedications: '',
      previousSurgery: '',
      surgeryDetails: ''
    },
    organFunction: {
      creatinine: null,
      egfr: null,
      kidneyImaging: '',
      kidneyNotes: '',
      alt: null,
      ast: null,
      bilirubin: null,
      liverImaging: '',
      liverNotes: '',
      ejectionFraction: null,
      echocardiogram: '',
      cardiacNotes: '',
      pao2Fio2Ratio: null,
      chestImaging: '',
      pulmonaryNotes: '',
      fastingGlucose: null,
      hba1c: null,
      pancreaticNotes: '',
      severeOrganFailure: '',
      severeOrganFailureDetails: ''
    },
    infectiousDiseaseScreening: {
      hivStatus: '',
      hbsAg: '',
      hbcAb: '',
      hcvAb: '',
      htlvStatus: '',
      cmvStatus: '',
      ebvStatus: '',
      syphilisScreen: '',
      toxoplasmaStatus: '',
      tuberculosisScreen: '',
      recentTravel: '',
      travelDetails: '',
      recentInfection: '',
      infectionDetails: ''
    },
    immunologicalAssessment: {
      donorBloodGroup: '',
      recipientBloodGroup: '',
      aboCompatibility: '',
      hlaA: '',
      hlaB: '',
      hlaC: '',
      hlaDr: '',
      hlaDq: '',
      hlaDp: '',
      hlaMatchLevel: '',
      crossmatchResult: '',
      pra: null,
      donorSpecificAntibodies: '',
      dsaDetails: ''
    },
    surgicalAssessment: {
      asaGrade: '',
      previousAnaesthetic: '',
      anaestheticComplications: '',
      complicationDetails: '',
      mallampatiScore: '',
      airwayConcerns: '',
      airwayDetails: '',
      surgicalFitness: '',
      surgicalFitnessNotes: '',
      plannedProcedure: '',
      smokingStatus: '',
      alcoholUse: ''
    },
    psychologicalAssessment: {
      mentalCapacityConfirmed: '',
      understandsProcedure: '',
      understandsRisks: '',
      voluntaryDecision: '',
      coercionConcerns: '',
      coercionDetails: '',
      ambivalence: '',
      ambivalenceDetails: '',
      anxietyAboutProcedure: '',
      previousPsychologicalIssues: '',
      psychologicalIssueDetails: '',
      supportNetwork: '',
      willingToProceed: ''
    },
    ethicalLegalRequirements: {
      htaAct2004Compliant: '',
      independentAssessorReview: '',
      independentAssessorName: '',
      independentAssessorDate: '',
      informedConsentGiven: '',
      consentFormSigned: '',
      consentDate: '',
      witnessName: '',
      witnessRole: '',
      informationLeafletProvided: '',
      questionsAnswered: '',
      financialRewardCheck: '',
      ethicsCommitteeApproval: '',
      ethicsApprovalReference: ''
    },
    eligibilityAllocation: {
      eligibilityDecision: '',
      eligibilityConditions: '',
      deferralReason: '',
      deferralDuration: '',
      allocatedOrgans: '',
      intendedRecipientCentre: '',
      assessorName: '',
      assessorRole: '',
      assessmentDate: '',
      additionalNotes: ''
    }
  };
}

/**
 * Svelte 5 reactive store for the organ donation assessment, with localStorage
 * persistence so an in-progress assessment survives a page reload. Drafts are
 * keyed by assessment id so each record edits independently.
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
          localStorage.setItem(key, snapshot);
        });
      });
    }
  }

  /**
   * Load the assessment for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` assessment is used
   * (e.g. a sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that captured a section reference
   * (e.g. `const d = assessment.data.demographics`) stay bound to live state.
   */
  loadForId(id: string, seed?: AssessmentData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.currentStep = 1;

    let draft: AssessmentData | null = null;
    if (browser) {
      const raw = localStorage.getItem(storageKey(key));
      this.hadDraftAtLoad = raw !== null;
      this.#loaded = true;
      if (raw) {
        try {
          draft = JSON.parse(raw) as AssessmentData;
        } catch {
          // Ignore corrupt storage.
        }
      }
    }
    deepAssign(
      this.data as unknown as Record<string, unknown>,
      (draft ?? seed ?? createDefaultAssessment()) as unknown as Record<string, unknown>
    );
  }

  reset() {
    this.hadDraftAtLoad = false;
    deepAssign(
      this.data as unknown as Record<string, unknown>,
      createDefaultAssessment() as unknown as Record<string, unknown>
    );
    this.result = null;
    this.currentStep = 1;
    if (browser) {
      localStorage.removeItem(storageKey(this.id));
    }
  }
}

/**
 * Deep-merge `source` into `target`, recursing into plain objects so nested
 * object identities are preserved (primitives and arrays are replaced). This
 * keeps Svelte's deep `$state` proxies — and any references captured from
 * them — reactive when a new assessment is loaded.
 */
function deepAssign(target: Record<string, unknown>, source: Record<string, unknown>) {
  for (const key of Object.keys(source)) {
    // Draft data comes from localStorage or an import: never walk into prototype keys.
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const sv = source[key];
    const tv = target[key];
    if (sv && typeof sv === 'object' && !Array.isArray(sv) && tv && typeof tv === 'object') {
      deepAssign(tv as Record<string, unknown>, sv as Record<string, unknown>);
    } else {
      target[key] = sv;
    }
  }
}

export const assessment = new AssessmentStore();
