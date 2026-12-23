// Chronic kidney disease review classification rules (NICE NG203, KDIGO
// 2012/2024). Pure helper functions, no I/O. This module owns the domain logic
// the grader orchestrates:
//
//   gfrCategory(egfr)        -> G1 | G2 | G3a | G3b | G4 | G5 | null
//   albuminuriaCategory(acr) -> A1 | A2 | A3 | null
//   kdigoRiskZone(g, a)      -> { zone, provisional }
//   selectBpTarget(data)     -> the applicable clinic BP target (mmHg)
//   isRapidDecline(data)     -> sustained eGFR decline check
//   COMPONENTS + satisfied   -> review-completeness bundle items
//
// The engine is a KDIGO classification and documentation-completeness tool,
// NOT a numeric score. See spec §4.

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').GfrCategory} GfrCategory
 * @typedef {import('./types.js').AlbuminuriaCategory} AlbuminuriaCategory
 * @typedef {import('./types.js').KdigoRiskZone} KdigoRiskZone
 * @typedef {import('./types.js').BpTarget} BpTarget
 */

/** A numeric field is present when it is neither null nor undefined nor NaN. */
function present(v) {
  return v !== null && v !== undefined && !Number.isNaN(v);
}

/**
 * KDIGO G-stage from the current eGFR (mL/min/1.73 m^2), spec §4.
 *   >= 90 -> G1;  60..89 -> G2;  45..59 -> G3a;  30..44 -> G3b;
 *   15..29 -> G4;  < 15 -> G5;  null -> null
 * @param {number | null} egfr
 * @returns {GfrCategory}
 */
function gfrCategory(egfr) {
  if (!present(egfr)) return null;
  if (egfr >= 90) return 'G1';
  if (egfr >= 60) return 'G2';
  if (egfr >= 45) return 'G3a';
  if (egfr >= 30) return 'G3b';
  if (egfr >= 15) return 'G4';
  return 'G5';
}

/**
 * KDIGO albuminuria stage from the urine ACR (mg/mmol), spec §4.
 *   < 3 -> A1;  3..30 -> A2;  > 30 -> A3;  null -> null
 * @param {number | null} acr
 * @returns {AlbuminuriaCategory}
 */
function albuminuriaCategory(acr) {
  if (!present(acr)) return null;
  if (acr < 3) return 'A1';
  if (acr <= 30) return 'A2';
  return 'A3';
}

// KDIGO risk heat-map indexed by G-stage row and A-stage column (spec §4).
const HEAT_MAP = {
  G1:  { A1: 'low',       A2: 'moderate',  A3: 'high' },
  G2:  { A1: 'low',       A2: 'moderate',  A3: 'high' },
  G3a: { A1: 'moderate',  A2: 'high',      A3: 'very-high' },
  G3b: { A1: 'high',      A2: 'very-high', A3: 'very-high' },
  G4:  { A1: 'very-high', A2: 'very-high', A3: 'very-high' },
  G5:  { A1: 'very-high', A2: 'very-high', A3: 'very-high' }
};

/**
 * KDIGO risk zone from the G-stage × albuminuria-stage heat-map (spec §4).
 *
 * With one stage missing, this is the least severe zone the other still allows,
 * marked provisional. A low one is withheld (null), because the missing stage
 * could raise it.
 * @param {GfrCategory} g
 * @param {AlbuminuriaCategory} a
 * @returns {{ zone: KdigoRiskZone, provisional: boolean }}
 */
function kdigoRiskZone(g, a) {
  if (!g && !a) return { zone: null, provisional: false };
  const zone = HEAT_MAP[g || 'G1'][a || 'A1'];
  if (g && a) return { zone, provisional: false };
  return zone === 'low' ? { zone: null, provisional: false } : { zone, provisional: true };
}

/**
 * Select the applicable blood-pressure target (NICE NG203, spec §4).
 *
 * Target is 130/80 mmHg when ACR ≥ 70 mg/mmol; otherwise 140/90 mmHg, with or
 * without diabetes. Null until the ACR is recorded.
 * @param {AssessmentData} data
 * @returns {{ target: BpTarget | null, group: string }}
 */
function selectBpTarget(data) {
  const acr = data.albuminuria.acr;
  if (!present(acr)) return { target: null, group: 'ACR not recorded' };
  return acr >= 70
    ? { target: { systolic: 130, diastolic: 80 }, group: 'ACR ≥ 70 mg/mmol' }
    : { target: { systolic: 140, diastolic: 90 }, group: 'ACR below 70 mg/mmol' };
}

/**
 * Whether the recorded blood pressure is below the applicable target. One
 * reading at or above it is enough for "no". With no ACR, both possible targets
 * are tried. Null when the answer still depends on what is missing.
 * @param {AssessmentData} data
 * @param {BpTarget | null} target
 * @returns {boolean | null}
 */
function bloodPressureAtTarget(data, target) {
  const s = data.bloodPressure.systolicBloodPressure;
  const d = data.bloodPressure.diastolicBloodPressure;
  const targets = target
    ? [target]
    : [
        { systolic: 130, diastolic: 80 },
        { systolic: 140, diastolic: 90 }
      ];
  const results = targets.map((t) => {
    if ((present(s) && s >= t.systolic) || (present(d) && d >= t.diastolic)) return false;
    return present(s) && present(d) ? true : null;
  });
  return results.every((r) => r === results[0]) ? results[0] : null;
}

/**
 * Rapid eGFR decline (spec §4). True when current and previous eGFR are both
 * present and either:
 *   - a fall of >= 25 % from the previous value AND a change in G-stage within
 *     12 months (or over an unknown interval), or
 *   - an annualised fall of >= 15 mL/min/1.73 m^2 between the two sample dates
 *     (when both dates are present and span > 0 years; otherwise the raw fall
 *     between the two values is used).
 * @param {AssessmentData} data
 * @returns {boolean}
 */
function isRapidDecline(data) {
  const cur = data.renal.egfr;
  const prev = data.renal.previousEgfr;
  if (!present(cur) || !present(prev) || prev <= 0) return false;

  const drop = prev - cur;
  if (drop <= 0) return false;

  const years = yearsBetween(data.renal.previousEgfrDate, data.renal.egfrSampleDate);
  // 366 days, so that two samples on the same date a year apart always count.
  const within12Months = years === null || years <= 0 || years <= 366 / 365.25;

  const percentDrop = drop / prev;
  const stageChanged = gfrCategory(cur) !== gfrCategory(prev);
  if (percentDrop >= 0.25 && stageChanged && within12Months) return true;

  const annualisedDrop = years && years > 0 ? drop / years : drop;
  return annualisedDrop >= 15;
}

/** Years between two ISO date strings, or null when either is unparseable. */
function yearsBetween(fromIso, toIso) {
  if (!fromIso || !toIso) return null;
  const from = new Date(fromIso);
  const to = new Date(toIso);
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) return null;
  const ms = to.getTime() - from.getTime();
  return ms / (365.25 * 24 * 60 * 60 * 1000);
}

/**
 * The core review bundle components graded for completeness (spec §4). eGFR is
 * the gate (its absence makes the review incomplete); the KDIGO bundle also
 * requires ACR, blood pressure, a documented medication review, and the core
 * CKD bloods (potassium and haemoglobin).
 *
 * @type {{ component: string, label: string, gate?: boolean,
 *          satisfied: (d: AssessmentData) => boolean }[]}
 */
const COMPONENTS = [
  {
    component: 'egfr',
    label: 'Renal function (eGFR)',
    gate: true,
    satisfied: (d) => present(d.renal.egfr)
  },
  {
    component: 'acr',
    label: 'Albuminuria (urine ACR)',
    satisfied: (d) => present(d.albuminuria.acr)
  },
  {
    component: 'blood-pressure',
    label: 'Blood pressure (systolic and diastolic)',
    satisfied: (d) =>
      present(d.bloodPressure.systolicBloodPressure) &&
      present(d.bloodPressure.diastolicBloodPressure)
  },
  {
    component: 'medication-review',
    label: 'Structured medication review',
    satisfied: (d) => d.medication.medicationReviewCompleted === 'yes'
  },
  {
    component: 'core-bloods',
    label: 'Core CKD bloods (potassium and haemoglobin)',
    satisfied: (d) =>
      present(d.bloods.potassium) && present(d.bloods.haemoglobin)
  }
];

export { present, gfrCategory, albuminuriaCategory, kdigoRiskZone, selectBpTarget, bloodPressureAtTarget, isRapidDecline, COMPONENTS };
