import type {
  AssessmentData,
  BpTarget,
  ComponentRule,
  ControlClass,
  HypertensionStage,
  PrimarySource
} from './types';
import { present } from './utils';

// Hypertension-review classification rules (NICE NG136). Pure helper functions,
// no I/O. This module owns the domain logic the grader orchestrates:
//
//   selectTarget(data)      -> the NICE NG136 clinic + home BP target
//   classifyControl(...)    -> controlled | uncontrolled | severe-uncontrolled
//   computeStage(data)      -> none | stage-1 | stage-2 | stage-3-severe
//   COMPONENTS              -> review-completeness components
//
// The engine is a control-classification and documentation-completeness tool,
// NOT a numeric score. See spec §4.

/**
 * The answers that could still change the blood-pressure target: the age band, whether
 * the person has chronic kidney disease (CKD), and the urine ACR of a person with CKD.
 */
export function missingTargetAnswers(data: AssessmentData): string[] {
  const { chronicKidneyDisease } = data.diagnosis;
  const missing: string[] = [];
  if (!data.identification.ageBand) missing.push('age band');
  if (!chronicKidneyDisease) missing.push('chronic kidney disease');
  if (chronicKidneyDisease !== 'no' && !present(data.urine.urineAcr)) {
    missing.push('urine ACR');
  }
  return missing;
}

/** Clinic target from NICE NG136 tables 1 and 2. Every target means "below". */
function clinicTarget(over80: boolean, ckd: boolean, acrHigh: boolean) {
  if (ckd && acrHigh) return { systolic: 130, diastolic: 80 };
  if (over80 && !ckd) return { systolic: 150, diastolic: 90 };
  return { systolic: 140, diastolic: 90 };
}

/** NG136 1.4.22: home and ambulatory targets are 5 mmHg lower than clinic targets. */
function homeTarget(clinic: { systolic: number; diastolic: number }) {
  return { systolic: clinic.systolic - 5, diastolic: clinic.diastolic - 5 };
}

/**
 * Select the blood-pressure target (spec §4.1) from the answers given. An unanswered
 * age counts as under 80 and unanswered CKD as none; `group` then says the target is
 * provisional. Type 2 diabetes does not change the target.
 */
export function selectTarget(data: AssessmentData): BpTarget {
  const over80 = data.identification.ageBand === '>=80';
  const ckd = data.diagnosis.chronicKidneyDisease === 'yes';
  const acr = data.urine.urineAcr;
  const acrHigh = acr !== null && present(acr) && acr >= 70;

  let group = over80 ? 'Age 80 and over' : 'Age under 80';
  if (ckd)
    group += acrHigh ? ', CKD with ACR 70 mg/mmol and over' : ', CKD with ACR under 70 mg/mmol';
  const missing = missingTargetAnswers(data);
  if (missing.length > 0) group += ` (provisional: ${missing.join(', ')} not recorded)`;

  const clinic = clinicTarget(over80, ckd, acrHigh);
  return { clinic, home: homeTarget(clinic), group };
}

/** The tightest and loosest clinic targets that the unanswered questions still allow. */
function targetRange(data: AssessmentData) {
  const { ageBand } = data.identification;
  const { chronicKidneyDisease } = data.diagnosis;
  const acr = data.urine.urineAcr;
  const known = acr !== null && present(acr);
  return {
    tightest: clinicTarget(
      ageBand === '>=80',
      chronicKidneyDisease !== 'no',
      known ? acr >= 70 : true
    ),
    loosest: clinicTarget(
      ageBand === '>=80' || !ageBand,
      chronicKidneyDisease === 'yes',
      known && acr >= 70
    )
  };
}

/**
 * Classify blood-pressure control (spec §4.2).
 *
 * One clinic value of 180 systolic or 120 diastolic is enough for severe. Otherwise the
 * home or ambulatory reading decides if complete or definitely raised. One
 * value at or above the target is enough for uncontrolled; controlled needs both values,
 * below every target still possible. In any other case the class is ''.
 */
export function classifyControl(data: AssessmentData): {
  controlClass: ControlClass;
  primarySource: PrimarySource;
} {
  const c = data.clinicBp;
  const h = data.homeBp;
  const clinicValues = [c.clinicSystolic, c.clinicDiastolic].filter(present).length;
  const homeValues = [h.homeSystolic, h.homeDiastolic].filter(present).length;

  const atLeast = (value: number | null, limit: number) =>
    value !== null && present(value) && value >= limit;
  if (atLeast(c.clinicSystolic, 180) || atLeast(c.clinicDiastolic, 120)) {
    return { controlClass: 'severe-uncontrolled', primarySource: 'clinic' };
  }

  const { tightest, loosest } = targetRange(data);
  const homeReaches = (target: { systolic: number; diastolic: number }) =>
    atLeast(h.homeSystolic, target.systolic) || atLeast(h.homeDiastolic, target.diastolic);
  const clinicReaches = (target: { systolic: number; diastolic: number }) =>
    atLeast(c.clinicSystolic, target.systolic) || atLeast(c.clinicDiastolic, target.diastolic);

  if (homeReaches(homeTarget(loosest)))
    return { controlClass: 'uncontrolled', primarySource: 'home' };
  const homeMayBeHigh = homeReaches(homeTarget(tightest));
  if (homeValues === 2) {
    return { controlClass: homeMayBeHigh ? '' : 'controlled', primarySource: 'home' };
  }
  if (clinicReaches(loosest)) return { controlClass: 'uncontrolled', primarySource: 'clinic' };
  if (homeMayBeHigh || (homeValues && !clinicValues))
    return { controlClass: '', primarySource: 'home' };
  if (!clinicValues) return { controlClass: '', primarySource: 'none' };
  return {
    controlClass: clinicValues === 2 && !clinicReaches(tightest) ? 'controlled' : '',
    primarySource: 'clinic'
  };
}

/**
 * Assign a hypertension stage from the raw readings (spec §4.3).
 *
 * Stage 3 (severe) needs one clinic value only. Stages 1 and 2 need the clinic and the
 * home reading both to reach their thresholds where both are present, else the one that
 * is. 'none' needs a complete reading below stage 1; without one the stage is ''.
 */
export function computeStage(data: AssessmentData): HypertensionStage {
  const cs = data.clinicBp.clinicSystolic;
  const cd = data.clinicBp.clinicDiastolic;
  const hs = data.homeBp.homeSystolic;
  const hd = data.homeBp.homeDiastolic;

  const atLeast = (value: number | null, limit: number) =>
    value !== null && present(value) && value >= limit;
  const clinicMeets = (s: number, d: number) => atLeast(cs, s) || atLeast(cd, d);
  const homeMeets = (s: number, d: number) => atLeast(hs, s) || atLeast(hd, d);
  const hasClinic = present(cs) || present(cd);
  const hasHome = present(hs) || present(hd);

  if (clinicMeets(180, 120)) return 'stage-3-severe';
  if (!hasClinic && !hasHome) return '';

  const meets = (clinic: [number, number], home: [number, number]) =>
    (!hasClinic || clinicMeets(...clinic)) && (!hasHome || homeMeets(...home));
  if (meets([160, 100], [150, 95])) return 'stage-2';
  if (meets([140, 90], [135, 85])) return 'stage-1';

  const clinicBelow = present(cs) && present(cd) && !clinicMeets(140, 90);
  const homeBelow = present(hs) && present(hd) && !homeMeets(135, 85);
  return clinicBelow || homeBelow ? 'none' : '';
}

/**
 * The core review components graded for completeness (spec §4.4). Blood pressure
 * is the gate (its absence makes the review incomplete); the remaining secondary
 * components each contribute to complete vs partial.
 */
export const COMPONENTS: ComponentRule[] = [
  {
    component: 'blood-pressure',
    label: 'Blood pressure (clinic or home/ambulatory)',
    gate: true,
    satisfied: (d) =>
      (present(d.clinicBp.clinicSystolic) && present(d.clinicBp.clinicDiastolic)) ||
      (present(d.homeBp.homeSystolic) && present(d.homeBp.homeDiastolic))
  },
  {
    component: 'medication-adherence',
    label: 'Medication and adherence',
    satisfied: (d) => d.medication.adherence !== ''
  },
  {
    component: 'cardiovascular-risk',
    label: 'Cardiovascular risk (QRISK)',
    satisfied: (d) => present(d.cardiovascularRisk.qriskPercent)
  },
  {
    component: 'renal-bloods',
    label: 'U&E (creatinine / eGFR / potassium)',
    satisfied: (d) =>
      present(d.bloods.serumCreatinine) ||
      present(d.bloods.egfr) ||
      present(d.bloods.serumPotassium)
  },
  {
    component: 'hba1c',
    label: 'HbA1c',
    satisfied: (d) => present(d.bloods.hba1c)
  },
  {
    component: 'lipids',
    label: 'Lipids (total / HDL cholesterol)',
    satisfied: (d) => present(d.bloods.totalCholesterol) || present(d.bloods.hdlCholesterol)
  },
  {
    component: 'urine-acr',
    label: 'Urine albumin:creatinine ratio (ACR)',
    satisfied: (d) => present(d.urine.urineAcr)
  },
  {
    component: 'lifestyle',
    label: 'Lifestyle (smoking / BMI / advice)',
    satisfied: (d) =>
      d.cardiovascularRisk.smokingStatus !== '' ||
      present(d.lifestyle.bmi) ||
      d.lifestyle.lifestyleAdvice.trim() !== ''
  }
];
