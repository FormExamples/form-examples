import { browser } from '$app/env';
import type {
  AssessmentData,
  FlaggedIssue,
  PeEntry,
  PrehospitalResult,
  Reassessment,
  ValidationResult
} from '#lib/engine/types.js';

/** localStorage draft key for a given encounter id (defaults to `new`). */
function storageKey(id: string): string {
  return `who-prehospital-form.front-end-with-svelte.${id || 'new'}.v1`;
}

function emptyPe(): PeEntry {
  return { normal: false, notes: '' };
}

export function emptyReassessment(): Reassessment {
  return {
    time: '',
    hr: null,
    rr: null,
    tempC: null,
    spo2: null,
    spo2OnOxygen: '',
    rbs: null,
    pain: null,
    unchanged: false
  };
}

export function createDefaultAssessment(): AssessmentData {
  return {
    callerAndScene: {
      massCasualty: false,
      callerName: '',
      callerPhone: '',
      patientName: '',
      dateOfBirthOrAge: '',
      sex: '',
      patientAddress: '',
      occupation: '',
      date: '',
      sceneCallType: '',
      runNumber: '',
      sceneLocationType: '',
      sceneLocationOther: '',
      timeCallReceived: '',
      timeEnRouteToScene: '',
      timeArrivedAtScene: '',
      timeTransporting: '',
      timeAtFacility: '',
      timeInService: ''
    },
    chiefComplaintAndVitals: {
      chiefComplaint: '',
      injury: false,
      initialVitals: {
        time: '',
        hr: null,
        rr: null,
        bp: '',
        tempC: null,
        rbs: null,
        spo2: null,
        spo2OnOxygen: ''
      },
      careInProgressOnArrival: '',
      pregnant: '',
      painScore: null
    },
    highRiskSigns: {
      stridor: false,
      cyanosis: false,
      respiratoryDistress: false,
      poorPerfusion: false,
      weakFastPulse: false,
      capillaryRefillOver3s: false,
      heavyBleeding: false,
      childLethargy: false,
      childSunkenEyes: false,
      childSlowSkinPinch: false,
      childPoorDrinking: false,
      adultHrUnder50OrOver150: false,
      unresponsive: false,
      acuteConvulsions: false,
      hypoglycaemia: false,
      acuteFocalNeurologicDeficit: false,
      alteredMentalStatusWithFeverHypothermiaStiffNeckHeadache: false,
      highRiskTrauma: false,
      threatenedLimb: false,
      snakeBite: false,
      poisoningIngestionChemicalExposure: false,
      violentOrAggressive: false,
      tempOver39OrUnder36: false,
      acuteTesticularPainOrPriapism: false,
      pregnantWithHighRiskFindings: false,
      adultSevereChestOrAbdominalPainOrEcgIschaemia: false,
      infantUnder8Days: false,
      infantUnder2MonthsWithTempOver39OrUnder36: false
    },
    triage: {
      category: '',
      triagedFor: ''
    },
    airway: {
      normal: false,
      voiceChanges: false,
      stridor: false,
      oralAirwayBurns: false,
      angioedema: false,
      obstructedByTongue: false,
      obstructedByBlood: false,
      obstructedBySecretions: false,
      obstructedByVomit: false,
      obstructedByForeignBody: false,
      interventionRepositioning: false,
      interventionSuction: false,
      interventionOpa: false,
      interventionNpa: false,
      interventionLma: false,
      interventionBvm: false,
      interventionEtt: false,
      cSpineNotNeeded: false,
      cSpineDone: false,
      notes: ''
    },
    breathing: {
      normal: false,
      spontaneousRespiration: '',
      chestRiseShallow: false,
      chestRiseRetractions: false,
      chestRiseParadoxical: false,
      tracheaMidline: false,
      tracheaDeviatedLeft: false,
      tracheaDeviatedRight: false,
      breathSoundsNormal: false,
      breathSoundsNotes: '',
      oxygenLitres: null,
      oxygenNasalCannula: false,
      oxygenFaceMask: false,
      oxygenNonRebreather: false,
      oxygenBvm: false,
      oxygenBipapCpap: false,
      oxygenOther: '',
      notes: ''
    },
    circulation: {
      normal: false,
      skinWarm: false,
      skinDry: false,
      skinPale: false,
      skinCyanotic: false,
      skinMoist: false,
      skinCool: false,
      capillaryRefillUnder3: false,
      capillaryRefill3OrMore: false,
      pulsesWeak: false,
      pulsesAsymmetric: false,
      jvd: '',
      activeBleedingSite: '',
      bleedingControlledBandage: false,
      bleedingControlledTourniquet: false,
      bleedingControlledDirectPressure: false,
      bleedingControlTime: '',
      accessIvSite: '',
      accessIvSize: '',
      accessIoSite: '',
      accessIoSize: '',
      ivfMls: null,
      ivfNs: false,
      ivfLr: false,
      ivfOther: '',
      pelvisStabilized: false,
      femurFractureStabilized: false,
      notes: ''
    },
    disability: {
      normal: false,
      bloodGlucose: null,
      avpu: '',
      gcsEye: null,
      gcsVerbal: null,
      gcsMotor: null,
      movesLeftArm: false,
      movesRightArm: false,
      movesLeftLeg: false,
      movesRightLeg: false,
      pupilSizeLeft: null,
      pupilSizeRight: null,
      pupilReactivityLeft: '',
      pupilReactivityRight: '',
      interventionGlucoseChecked: false,
      interventionGlucoseGiven: false,
      interventionNaloxoneGiven: false,
      notes: ''
    },
    exposure: {
      normal: false,
      exposedCompletely: false,
      notes: ''
    },
    sampleHistory: {
      signsSymptoms: '',
      signsSymptomsUnknown: false,
      allergies: '',
      allergiesUnknown: false,
      medications: '',
      medicationsUnknown: false,
      pastMedical: '',
      pastMedicalUnknown: false,
      pastSurgeries: '',
      pastSurgeriesUnknown: false,
      lastAteHours: null,
      lastAteUnknown: false,
      events: '',
      eventsUnknown: false
    },
    injuryDetails: {
      intent: '',
      mechanismFall: false,
      mechanismHitByFallingObject: false,
      mechanismStabCut: false,
      mechanismGunshot: false,
      mechanismSexualAssault: false,
      mechanismOtherBluntForce: false,
      mechanismSuffocationChokingHanging: false,
      mechanismDrowning: false,
      mechanismDrowningLifeVest: '',
      mechanismBurnCausedBy: '',
      mechanismPoisoningToxicExposure: false,
      mechanismUnknown: false,
      mechanismOther: '',
      roadTrafficDriver: false,
      roadTrafficPassenger: false,
      roadTrafficPedestrian: false,
      roadTrafficEjected: false,
      roadTrafficExtricated: false,
      vehicleType: '',
      vehicleOther: '',
      safetyAirbag: false,
      safetySeatbelt: false,
      safetyHelmet: false,
      safetyOtherRestraint: ''
    },
    physicalExam: {
      general: emptyPe(),
      heent: emptyPe(),
      respiratory: emptyPe(),
      cardiac: emptyPe(),
      abdominal: emptyPe(),
      pelvisGu: emptyPe(),
      neurologic: emptyPe(),
      psychiatric: emptyPe(),
      musculoskeletal: emptyPe(),
      skin: emptyPe()
    },
    additionalInterventions: {
      medsBronchodilators: false,
      medsEpinephrine: false,
      medsAspirin: false,
      medsSeizureMedication: false,
      medsAnalgesia: false,
      medsIvFluidInfusion: false,
      medsOther: '',
      procWoundBandaging: false,
      procBurnDressing: false,
      procSplintingReduction: false,
      procPelvicStabilization: false,
      procEcg: false,
      procOther: ''
    },
    assessmentAndPlan: {
      summary: '',
      differential: '',
      presumptiveDiagnoses: ''
    },
    reassessments: [],
    disposition: {
      disposition: '',
      handoverTime: '',
      handoverToName: '',
      handoverToCadre: '',
      handoverToSignature: '',
      finalVitals: {
        time: '',
        hr: null,
        rr: null,
        tempC: null,
        bp: '',
        spo2: null,
        spo2OnOxygen: ''
      },
      planDiscussedWithPatient: '',
      providerName: '',
      providerSignature: '',
      providerSignatureDate: ''
    }
  };
}

/**
 * Svelte 5 reactive store for the WHO Prehospital Form encounter, with
 * localStorage persistence so an in-progress run sheet survives a page reload.
 * Drafts are keyed by encounter id so each record edits independently.
 */
class AssessmentStore {
  data = $state<AssessmentData>(createDefaultAssessment());
  result = $state<PrehospitalResult | null>(null);
  validation = $state<ValidationResult | null>(null);
  flags = $state<FlaggedIssue[]>([]);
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
   * Load the encounter for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` record is used (e.g. a
   * sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that captured a section reference
   * (e.g. `const d = assessment.data.airway`) stay bound to live state.
   */
  loadForId(id: string, seed?: AssessmentData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.validation = null;
    this.flags = [];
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
    this.validation = null;
    this.flags = [];
    this.currentStep = 1;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  addReassessment() {
    if (this.data.reassessments.length < 3) {
      this.data.reassessments.push(emptyReassessment());
    }
  }

  removeReassessment(index: number) {
    if (index >= 0 && index < this.data.reassessments.length) {
      this.data.reassessments.splice(index, 1);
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
