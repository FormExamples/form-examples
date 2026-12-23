import type { AssessmentData } from './types';

/** Returns a human-readable label for a risk level. */
export function riskLevelLabel(level: string, provisional = false): string {
  if (provisional) return `At least ${riskLevelLabel(level)} (provisional)`;
  switch (level) {
    case 'low':
      return 'Low Risk';
    case 'intermediate':
      return 'Intermediate Risk';
    case 'high':
      return 'High Risk';
    default:
      return 'Incomplete';
  }
}

/** Convert mmol/L to mg/dL (multiply by 38.67). */
export function convertMmolToMg(mmol: number): number {
  return mmol * 38.67;
}

/** Calculate BMI from height (cm) and weight (kg). */
export function calculateBmi(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm === null || weightKg === null || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** Returns true if smoking_status indicates current smoker. */
export function isSmoker(status: string): boolean {
  return status === 'current';
}

/** Risk level colour class for display, mapped to Lily Design System tokens. */
export function riskLevelColor(level: string): string {
  switch (level) {
    case 'low':
      return 'bg-success text-success-content border-success';
    case 'intermediate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

// Framingham hard-CHD 10-year risk: the ATP III equation (NCEP 2002).
//
// Coefficients, baseline survivals, the treated-pressure term and the two
// smoking age caps are listed with their source in doc/scoring-equations.md.
// `front-end-with-html/js/utils.js` holds the same equation. Pure functions.

/** The seven items the equation needs, cholesterol in mg/dL. */
interface FraminghamInputs {
  age: number;
  sex: string;
  totalChol: number;
  hdlChol: number;
  sbp: number;
  treated: boolean;
  smoker: boolean;
}

type PartialInputs = { [K in keyof FraminghamInputs]: FraminghamInputs[K] | null };

/** Systolic pressure at or below this earns no treatment term, treated or not. */
const TREATMENT_TERM_ABOVE_SBP = 120;

/** Input limits of the ATP III calculator, used only to bound unanswered items. */
const LIMITS: Record<'age' | 'totalChol' | 'hdlChol' | 'sbp', number[]> = {
  age: [30, 79],
  totalChol: [130, 320],
  hdlChol: [20, 100],
  sbp: [90, 200]
};

/** The smoking-by-age term stops growing at this age, so it bounds a missing age too. */
const SMOKING_AGE_CAP = { male: 70, female: 78 };

/** A measurement counts as answered only when it is a number above zero. */
function measured(value: number | null): number | null {
  return typeof value === 'number' && value > 0 ? value : null;
}

/**
 * The seven items the equation needs, cholesterol in mg/dL. An unanswered item
 * is null: it is never replaced by a normal value.
 */
function framinghamInputs(data: AssessmentData): PartialInputs {
  const toMg = (value: number | null) => {
    const v = measured(value);
    if (v === null) return null;
    return data.cholesterol.cholesterolUnit === 'mmolL' ? convertMmolToMg(v) : v;
  };
  const treatment = data.bloodPressure.onBpTreatment;
  const smoking = data.smokingHistory.smokingStatus;
  return {
    age: measured(data.demographics.age),
    sex: data.demographics.sex || null,
    totalChol: toMg(data.cholesterol.totalCholesterol),
    hdlChol: toMg(data.cholesterol.hdlCholesterol),
    sbp: measured(data.bloodPressure.systolicBp),
    treated: treatment === '' ? null : treatment === 'yes',
    smoker: smoking === '' ? null : isSmoker(smoking)
  };
}

/** The equation itself, for seven known values. Returns 0-100, unrounded. */
function hardChdPercent(inputs: FraminghamInputs): number {
  const { age, sex, totalChol, hdlChol, sbp, treated, smoker } = inputs;
  const lnAge = Math.log(age);
  const lnTc = Math.log(totalChol);
  const lnHdl = Math.log(hdlChol);
  const lnSbp = Math.log(sbp);
  const trt = treated && sbp > TREATMENT_TERM_ABOVE_SBP ? 1 : 0;
  const smk = smoker ? 1 : 0;

  let l: number;
  let survival: number;
  if (sex === 'male') {
    l =
      52.00961 * lnAge +
      20.014077 * lnTc +
      -0.905964 * lnHdl +
      1.305784 * lnSbp +
      0.241549 * trt +
      12.096316 * smk +
      -4.605038 * lnAge * lnTc +
      -2.84367 * Math.log(Math.min(age, SMOKING_AGE_CAP.male)) * smk +
      -2.93323 * lnAge * lnAge +
      -172.300168;
    survival = 0.9402;
  } else {
    l =
      31.764001 * lnAge +
      22.465206 * lnTc +
      -1.187731 * lnHdl +
      2.552905 * lnSbp +
      0.420251 * trt +
      13.07543 * smk +
      -5.060998 * lnAge * lnTc +
      -2.996945 * Math.log(Math.min(age, SMOKING_AGE_CAP.female)) * smk +
      -146.5933061;
    survival = 0.98767;
  }
  return (1 - Math.pow(survival, Math.exp(l))) * 100;
}

/**
 * The 10-year risk of hard CHD as a percentage, or null while any of the seven
 * items is unanswered.
 */
export function calculateFraminghamRisk(data: AssessmentData): number | null {
  const known = framinghamInputs(data);
  if (Object.values(known).some((v) => v === null)) return null;
  return hardChdPercent(known as FraminghamInputs);
}

/**
 * The lowest risk the unanswered items still allow. Between the values tried
 * here the equation has no lower point: it is linear in the log of cholesterol
 * and pressure, and bends downwards in the log of age except at the smoking cap.
 */
export function lowestPossibleRisk(data: AssessmentData): number {
  const known = framinghamInputs(data);
  let cases: PartialInputs[] = [known];
  const vary = <K extends keyof FraminghamInputs>(key: K, values: FraminghamInputs[K][]) => {
    if (known[key] === null) {
      cases = cases.flatMap((c) => values.map((v) => ({ ...c, [key]: v })));
    }
  };
  vary('sex', ['male', 'female']);
  vary('age', [...LIMITS.age, SMOKING_AGE_CAP.male, SMOKING_AGE_CAP.female]);
  vary('totalChol', LIMITS.totalChol);
  vary('hdlChol', LIMITS.hdlChol);
  vary('sbp', LIMITS.sbp);
  vary('treated', [false, true]);
  vary('smoker', [false, true]);
  return Math.min(...cases.map((c) => hardChdPercent(c as FraminghamInputs)));
}

/** The unanswered items, named as the form names them. */
export function missingItems(data: AssessmentData): string[] {
  const known = framinghamInputs(data);
  const names: Record<keyof FraminghamInputs, string> = {
    age: 'age',
    sex: 'sex',
    totalChol: 'total cholesterol',
    hdlChol: 'HDL cholesterol',
    sbp: 'systolic blood pressure',
    treated: 'blood pressure treatment',
    smoker: 'smoking status'
  };
  return (Object.keys(names) as (keyof FraminghamInputs)[])
    .filter((key) => known[key] === null)
    .map((key) => names[key]);
}
