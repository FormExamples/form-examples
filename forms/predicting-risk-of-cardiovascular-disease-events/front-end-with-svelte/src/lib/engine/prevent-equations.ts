import type { AssessmentData, PreventEstimate, RiskCategory } from './types';
import { calculateBmi, isSmoker } from './utils';

// AHA PREVENT base equations: 10- and 30-year risk of total CVD, ASCVD and heart
// failure. Source and transformations: doc/prevent-equations.md.
// `front-end-with-html/js/prevent-equations.js` holds the same equations. Pure functions.

type Sex = 'female' | 'male';
type Horizon = 'tenYear' | 'thirtyYear';
type Outcome = 'totalCvd' | 'ascvd' | 'heartFailure';

interface PreventInputs {
  age: number;
  sex: Sex;
  totalChol: number;
  hdlChol: number;
  sbp: number;
  treated: boolean;
  statin: boolean;
  diabetes: boolean;
  smoker: boolean;
  egfr: number;
}

type PartialInputs = { [K in keyof PreventInputs]: PreventInputs[K] | null };
type MeasuredItem = 'age' | 'totalChol' | 'hdlChol' | 'sbp' | 'egfr';

/**
 * Coefficients in the order that `terms` returns:
 *   constant
 *   age
 *   age squared (30-year only)
 *   non-HDL cholesterol
 *   HDL cholesterol
 *   systolic below 110
 *   systolic 110 and above
 *   diabetes
 *   current smoker
 *   BMI below 30 (heart failure only)
 *   BMI 30 and above (heart failure only)
 *   eGFR below 60
 *   eGFR 60 and above
 *   on blood pressure treatment
 *   on a statin
 *   treatment x systolic 110 and above
 *   statin x non-HDL cholesterol
 *   age x non-HDL cholesterol
 *   age x HDL cholesterol
 *   age x systolic 110 and above
 *   age x diabetes
 *   age x current smoker
 *   age x BMI 30 and above (heart failure only)
 *   age x eGFR below 60
 */
// prettier-ignore
const COEFFICIENTS: Record<Horizon, Record<Outcome, Record<Sex, number[]>>> = {
  tenYear: {
    totalCvd: {
      female: [
        -3.307728, 0.7939329, 0, 0.0305239, -0.1606857, -0.2394003, 0.3600781, 0.8667604,
        0.5360739, 0, 0, 0.6045917, 0.0433769, 0.3151672, -0.1477655, -0.0663612,
        0.1197879, -0.0819715, 0.0306769, -0.0946348, -0.27057, -0.078715, 0, -0.1637806
      ],
      male: [
        -3.031168, 0.7688528, 0, 0.0736174, -0.0954431, -0.4347345, 0.3362658, 0.7692857,
        0.4386871, 0, 0, 0.5378979, 0.0164827, 0.288879, -0.1337349, -0.0475924,
        0.150273, -0.0517874, 0.0191169, -0.1049477, -0.2251948, -0.0895067, 0, -0.1543702
      ]
    },
    ascvd: {
      female: [
        -3.819975, 0.719883, 0, 0.1176967, -0.151185, -0.0835358, 0.3592852, 0.8348585,
        0.4831078, 0, 0, 0.4864619, 0.0397779, 0.2265309, -0.0592374, -0.0395762,
        0.0844423, -0.0567839, 0.0325692, -0.1035985, -0.2417542, -0.0791142, 0, -0.1671492
      ],
      male: [
        -3.500655, 0.7099847, 0, 0.1658663, -0.1144285, -0.2837212, 0.3239977, 0.7189597,
        0.3956973, 0, 0, 0.3690075, 0.0203619, 0.2036522, -0.0865581, -0.0322916,
        0.114563, -0.0300005, 0.0232747, -0.0927024, -0.2018525, -0.0970527, 0, -0.1217081
      ]
    },
    heartFailure: {
      female: [
        -4.310409, 0.8998235, 0, 0, 0, -0.4559771, 0.3576505, 1.038346,
        0.583916, -0.0072294, 0.2997706, 0.7451638, 0.0557087, 0.3534442, 0, -0.0981511,
        0, 0, 0, -0.0946663, -0.3581041, -0.1159453, -0.003878, -0.1884289
      ],
      male: [
        -3.946391, 0.8972642, 0, 0, 0, -0.6811466, 0.3634461, 0.923776,
        0.5023736, -0.0485841, 0.3726929, 0.6926917, 0.0251827, 0.2980922, 0, -0.0497731,
        0, 0, 0, -0.1289201, -0.3040924, -0.1401688, 0.0068126, -0.1797778
      ]
    }
  },
  thirtyYear: {
    totalCvd: {
      female: [
        -1.318827, 0.5503079, -0.0928369, 0.0409794, -0.1663306, -0.1628654, 0.3299505, 0.6793894,
        0.3196112, 0, 0, 0.1857101, 0.0553528, 0.2894, -0.075688, -0.056367,
        0.1071019, -0.0751438, 0.0301786, -0.0998776, -0.3206166, -0.1607862, 0, -0.1450788
      ],
      male: [
        -1.148204, 0.4627309, -0.0984281, 0.0836088, -0.1029824, -0.2140352, 0.2904325, 0.5331276,
        0.2141914, 0, 0, 0.1155556, 0.0603775, 0.232714, -0.0272112, -0.0384488,
        0.134192, -0.0511759, 0.0165865, -0.1101437, -0.2585943, -0.1566406, 0, -0.1166776
      ]
    },
    ascvd: {
      female: [
        -1.974074, 0.4669202, -0.0893118, 0.1256901, -0.1542255, -0.0018093, 0.322949, 0.6296707,
        0.268292, 0, 0, 0.100106, 0.0499663, 0.1875292, 0.0152476, -0.0276123,
        0.0736147, -0.0521962, 0.0316918, -0.1046101, -0.2727793, -0.1530907, 0, -0.1299149
      ],
      male: [
        -1.736444, 0.3994099, -0.0937484, 0.1744643, -0.120203, -0.0665117, 0.2753037, 0.4790257,
        0.1782635, 0, 0, -0.0218789, 0.0602553, 0.1421182, 0.0135996, -0.0218265,
        0.1013148, -0.0312619, 0.020673, -0.0920935, -0.2159947, -0.1548811, 0, -0.0712547
      ]
    },
    heartFailure: {
      female: [
        -2.205379, 0.6254374, -0.0983038, 0, 0, -0.3919241, 0.3142295, 0.8330787,
        0.3438651, 0.0594874, 0.2525536, 0.2981642, 0.0667159, 0.333921, 0, -0.0893177,
        0, 0, 0, -0.0974299, -0.404855, -0.1982991, -0.0035619, -0.1564215
      ],
      male: [
        -1.95751, 0.5681541, -0.1048388, 0, 0, -0.4761564, 0.30324, 0.6840338,
        0.2656273, 0.0833107, 0.26999, 0.2541805, 0.0638923, 0.2583631, 0, -0.0391938,
        0, 0, 0, -0.1269124, -0.3273572, -0.2043019, -0.0182831, -0.1342618
      ]
    }
  }
};

/** The published limits of each input. The equations give no result outside them. */
const LIMITS: Record<MeasuredItem, [number, number]> = {
  age: [30, 79],
  totalChol: [130, 320],
  hdlChol: [20, 100],
  sbp: [90, 200],
  egfr: [15, 140]
};

/** BMI is used for heart failure only, from 18.5 to below 40. */
const BMI_LIMITS = [18.5, 40];

/** 30-year risk is published for ages 30 to 59. */
const OLDEST_AGE_FOR_30_YEARS = 59;

const MMOL_PER_MG = 0.02586;

/** The equations' terms, in coefficient order, for a set of known inputs. */
function terms(x: PreventInputs & { bmi: number }): number[] {
  const flag = (v: boolean) => (v ? 1 : 0);
  const age = (x.age - 55) / 10;
  const nonHdl = (x.totalChol - x.hdlChol) * MMOL_PER_MG - 3.5;
  const hdl = (x.hdlChol * MMOL_PER_MG - 1.3) / 0.3;
  const sbpLow = (Math.min(x.sbp, 110) - 110) / 20;
  const sbpHigh = (Math.max(x.sbp, 110) - 130) / 20;
  const bmiLow = (Math.min(x.bmi, 30) - 25) / 5;
  const bmiHigh = (Math.max(x.bmi, 30) - 30) / 5;
  const egfrLow = (Math.min(x.egfr, 60) - 60) / -15;
  const egfrHigh = (Math.max(x.egfr, 60) - 90) / -15;
  const diabetes = flag(x.diabetes);
  const smoker = flag(x.smoker);
  const treated = flag(x.treated);
  const statin = flag(x.statin);
  return [
    1,
    age,
    age * age,
    nonHdl,
    hdl,
    sbpLow,
    sbpHigh,
    diabetes,
    smoker,
    bmiLow,
    bmiHigh,
    egfrLow,
    egfrHigh,
    treated,
    statin,
    treated * sbpHigh,
    statin * nonHdl,
    age * nonHdl,
    age * hdl,
    age * sbpHigh,
    age * diabetes,
    age * smoker,
    age * bmiHigh,
    age * egfrLow
  ];
}

/** Risk as a percentage, rounded to one decimal place. */
function percent(
  horizon: Horizon,
  outcome: Outcome,
  inputs: PreventInputs & { bmi: number }
): number {
  const coefficients = COEFFICIENTS[horizon][outcome][inputs.sex];
  const sum = terms(inputs).reduce((total, term, i) => total + term * coefficients[i], 0);
  return Math.round(1000 / (1 + Math.exp(-sum))) / 10;
}

/** A yes/no answer as true/false, or null when unanswered. */
function answered(value: string): boolean | null {
  return value === '' ? null : value === 'yes';
}

/**
 * The inputs for total CVD and ASCVD. An unanswered input is null: it is never
 * replaced by a normal value.
 */
function preventInputs(data: AssessmentData): PartialInputs {
  const smoking = data.smokingHistory.smokingStatus;
  const sex = data.demographics.sex;
  return {
    age: data.demographics.age,
    sex: sex === 'female' || sex === 'male' ? sex : null,
    totalChol: data.cholesterolLipids.totalCholesterol,
    hdlChol: data.cholesterolLipids.hdlCholesterol,
    sbp: data.bloodPressure.systolicBp,
    treated: answered(data.bloodPressure.onAntihypertensive),
    statin: answered(data.cholesterolLipids.onStatin),
    diabetes: answered(data.metabolicHealth.hasDiabetes),
    smoker: smoking === '' ? null : isSmoker(smoking),
    egfr: data.renalFunction.egfr
  };
}

const ITEM_NAMES: Record<keyof PreventInputs, string> = {
  age: 'age',
  sex: 'sex',
  totalChol: 'total cholesterol',
  hdlChol: 'HDL cholesterol',
  sbp: 'systolic blood pressure',
  treated: 'blood pressure treatment',
  statin: 'statin treatment',
  diabetes: 'diabetes',
  smoker: 'smoking status',
  egfr: 'eGFR'
};

const ITEM_UNITS: Record<MeasuredItem, string> = {
  age: ' years',
  totalChol: ' mg/dL',
  hdlChol: ' mg/dL',
  sbp: ' mmHg',
  egfr: ' mL/min/1.73 m²'
};

/** Why the equations do not apply to this patient, in words. */
function reasonsNotApplicable(data: AssessmentData, inputs: PartialInputs): string[] {
  const reasons = data.medicalHistory.hasKnownCvd === 'yes' ? ['known cardiovascular disease'] : [];
  for (const key of Object.keys(LIMITS) as MeasuredItem[]) {
    const [low, high] = LIMITS[key];
    const value = inputs[key];
    if (value !== null && (value < low || value > high)) {
      reasons.push(`${ITEM_NAMES[key]} outside ${low}-${high}${ITEM_UNITS[key]}`);
    }
  }
  return reasons;
}

/**
 * The lowest 10-year total CVD risk the unanswered inputs still allow. The sum is
 * linear in each input between the values tried here (limits, and the points where
 * the pressure and eGFR terms change slope), so nothing between them is lower.
 */
function lowestPossibleRisk(inputs: PartialInputs): number {
  let cases: PartialInputs[] = [inputs];
  const vary = <K extends keyof PreventInputs>(key: K, values: PreventInputs[K][]) => {
    if (inputs[key] === null) {
      cases = cases.flatMap((c) => values.map((v) => ({ ...c, [key]: v })));
    }
  };
  vary('sex', ['female', 'male']);
  vary('age', LIMITS.age);
  vary('totalChol', LIMITS.totalChol);
  vary('hdlChol', LIMITS.hdlChol);
  vary('sbp', [LIMITS.sbp[0], 110, LIMITS.sbp[1]]);
  vary('egfr', [LIMITS.egfr[0], 60, LIMITS.egfr[1]]);
  vary('treated', [false, true]);
  vary('statin', [false, true]);
  vary('diabetes', [false, true]);
  vary('smoker', [false, true]);
  // BMI has no weight in total CVD; any value will do.
  return Math.min(
    ...cases.map((c) => percent('tenYear', 'totalCvd', { ...(c as PreventInputs), bmi: 25 }))
  );
}

function categoryFor(tenYearPercent: number): RiskCategory {
  if (tenYearPercent < 5) return 'low';
  if (tenYearPercent < 7.5) return 'borderline';
  if (tenYearPercent < 20) return 'intermediate';
  return 'high';
}

/**
 * The PREVENT estimates and the category read from 10-year total CVD risk.
 *
 * There are no percentages while an input is unanswered, or when the equations do
 * not apply. The category is then '' unless the answers so far already reach a
 * category above low, which is shown as provisional.
 */
export function estimatePreventRisk(data: AssessmentData): PreventEstimate {
  const inputs = preventInputs(data);
  const notApplicable = reasonsNotApplicable(data, inputs);
  const missingItems = (Object.keys(ITEM_NAMES) as (keyof PreventInputs)[])
    .filter((key) => inputs[key] === null)
    .map((key) => ITEM_NAMES[key]);

  const result: PreventEstimate = {
    riskCategory: '',
    provisional: false,
    tenYearRiskPercent: null,
    tenYearAscvdPercent: null,
    tenYearHeartFailurePercent: null,
    thirtyYearRiskPercent: null,
    thirtyYearAscvdPercent: null,
    thirtyYearHeartFailurePercent: null,
    missingItems,
    notApplicable
  };
  if (notApplicable.length > 0) return result;

  if (missingItems.length > 0) {
    const lowest = categoryFor(lowestPossibleRisk(inputs));
    if (lowest !== 'low') {
      result.riskCategory = lowest;
      result.provisional = true;
    }
    return result;
  }

  const bmi =
    data.metabolicHealth.bmi ??
    calculateBmi(data.demographics.heightCm, data.demographics.weightKg);
  const bmiUsable = bmi !== null && bmi >= BMI_LIMITS[0] && bmi < BMI_LIMITS[1];
  // BMI has no weight in total CVD or ASCVD, so those do not wait for it.
  const known = { ...(inputs as PreventInputs), bmi: bmiUsable ? bmi : 25 };

  result.tenYearRiskPercent = percent('tenYear', 'totalCvd', known);
  result.tenYearAscvdPercent = percent('tenYear', 'ascvd', known);
  if (bmiUsable) result.tenYearHeartFailurePercent = percent('tenYear', 'heartFailure', known);
  if (known.age <= OLDEST_AGE_FOR_30_YEARS) {
    result.thirtyYearRiskPercent = percent('thirtyYear', 'totalCvd', known);
    result.thirtyYearAscvdPercent = percent('thirtyYear', 'ascvd', known);
    if (bmiUsable) {
      result.thirtyYearHeartFailurePercent = percent('thirtyYear', 'heartFailure', known);
    }
  }
  result.riskCategory = categoryFor(result.tenYearRiskPercent);
  return result;
}
