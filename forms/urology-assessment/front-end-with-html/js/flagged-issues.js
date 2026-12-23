// Flagged-issue detection for the Urology Assessment. Independent of the
// IPSS total (which the grader computes), this module raises clinician-
// facing flags for severe symptoms, hematuria, elevated PSA, renal
// impairment, urinary retention, recurrent UTI, family history of cancers
// or kidney disease, medication interactions, neurogenic bladder, and
// erectile dysfunction with significant LUTS.
//
// Mirrors the SvelteKit reference engine (`flagged-issues.ts`).

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

/**
 * NICE NG12 PSA thresholds (ng/mL) for a suspected cancer pathway referral, by
 * age. NG12 gives no number below 40 or above 79: it asks for clinical
 * judgement there.
 */
const psaThresholds = [
  { from: 40, to: 49, above: 2.5 },
  { from: 50, to: 59, above: 3.5 },
  { from: 60, to: 69, above: 4.5 },
  { from: 70, to: 79, above: 6.5 }
];

/** Age in whole years on an ISO date (YYYY-MM-DD), or null without a birth date. */
function ageOn(dateOfBirth, isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null;
  const years = Number(isoDate.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  return isoDate.slice(5) < dateOfBirth.slice(5) ? years - 1 : years;
}

/**
 * The PSA flag, if any. The age is the age on the test date, because that is
 * the age the result belongs to; without a test date it is the age today.
 */
function psaFlag(data) {
  const psa = data.renalFunction.psa;
  if (psa === null || psa === undefined) return null;
  const testDate = data.renalFunction.psaDate || new Date().toISOString().slice(0, 10);
  const age = ageOn(data.demographics.dateOfBirth, testDate);
  const band = age === null ? undefined : psaThresholds.find((b) => age >= b.from && age <= b.to);

  if (band) {
    if (psa <= band.above) return null;
    return {
      id: 'FLAG-PSA-001',
      category: 'Elevated PSA',
      message: `PSA ${psa} ng/mL at age ${age} is above the NICE NG12 threshold of ${band.above} for ages ${band.from}-${band.to} - consider suspected cancer pathway referral`,
      priority: 'high'
    };
  }
  // At or below the lowest threshold, an unknown age cannot change the answer
  // within the ages that NG12 gives numbers for.
  if (age === null && psa <= 2.5) return null;
  return {
    id: 'FLAG-PSA-002',
    category: 'PSA Needs Judgement',
    message:
      age === null
        ? `PSA ${psa} ng/mL cannot be compared with the NICE NG12 age thresholds without a date of birth`
        : `PSA ${psa} ng/mL at age ${age}: NICE NG12 gives no threshold below 40 or above 79 - use clinical judgement`,
    // Above the highest threshold the result would be raised at any age.
    priority: psa > 6.5 ? 'high' : 'medium'
  };
}

/**
 * @param {AssessmentData} data
 * @returns {AdditionalFlag[]}
 */
function detectAdditionalFlags(data) {
  /** @type {AdditionalFlag[]} */
  const flags = [];

  // ─── Severe IPSS symptoms ────────────────────────────────
  const q = data.ipssQuestionnaire;
  const scores = [q.q1, q.q2, q.q3, q.q4, q.q5, q.q6, q.q7];
  const totalIPSS = scores.reduce((sum, s) => sum + (s == null ? 0 : s), 0);
  if (totalIPSS >= 20) {
    flags.push({
      id: 'FLAG-SEVERE-001',
      category: 'Severe Symptoms',
      message: `IPSS score ${scores.some((s) => s == null) ? 'at least ' : ''}${totalIPSS}/35 indicates severe lower urinary tract symptoms - urgent urological referral recommended`,
      priority: 'high'
    });
  }

  // ─── Hematuria ───────────────────────────────────────────
  if (data.urinarySymptoms.hematuria === 'yes') {
    flags.push({
      id: 'FLAG-HEMATURIA-001',
      category: 'Hematuria',
      message: 'Patient reports hematuria - urgent investigation required to rule out malignancy',
      priority: 'high'
    });
  }

  // ─── PSA by age ──────────────────────────────────────────
  const psa = psaFlag(data);
  if (psa) flags.push(psa);

  // ─── Renal impairment ────────────────────────────────────
  if (data.renalFunction.eGFR !== null && data.renalFunction.eGFR < 60) {
    flags.push({
      id: 'FLAG-RENAL-001',
      category: 'Renal Impairment',
      message: `eGFR ${data.renalFunction.eGFR} mL/min indicates renal impairment - assess for obstructive uropathy`,
      priority: 'high'
    });
  }

  // ─── Urinary retention (significant straining + weak stream) ─
  if (
    data.urinarySymptoms.straining === 'yes' &&
    data.urinarySymptoms.stream === 'weak'
  ) {
    flags.push({
      id: 'FLAG-RETENTION-001',
      category: 'Urinary Retention',
      message: 'Straining with weak stream suggests possible urinary retention - post-void residual measurement recommended',
      priority: 'medium'
    });
  }

  // ─── Recurrent UTI ───────────────────────────────────────
  if (data.urinarySymptoms.dysuria === 'yes' && data.urinarySymptoms.frequency === 'yes') {
    flags.push({
      id: 'FLAG-UTI-001',
      category: 'Recurrent UTI',
      message: 'Dysuria with frequency may indicate recurrent urinary tract infection - urine culture recommended',
      priority: 'medium'
    });
  }

  // ─── Family history of prostate cancer ───────────────────
  if (data.familyHistory.prostateCancer === 'yes') {
    flags.push({
      id: 'FLAG-FAMILY-PC-001',
      category: 'Family History',
      message: 'Family history of prostate cancer - increased personal risk, recommend regular PSA monitoring',
      priority: 'high'
    });
  }

  // ─── Family history of bladder cancer ────────────────────
  if (data.familyHistory.bladderCancer === 'yes') {
    flags.push({
      id: 'FLAG-FAMILY-BC-001',
      category: 'Family History',
      message: 'Family history of bladder cancer - monitor for hematuria and other warning signs',
      priority: 'medium'
    });
  }

  // ─── Family history of kidney disease ────────────────────
  if (data.familyHistory.kidneyDisease === 'yes') {
    flags.push({
      id: 'FLAG-FAMILY-KD-001',
      category: 'Family History',
      message: 'Family history of kidney disease - regular renal function monitoring recommended',
      priority: 'medium'
    });
  }

  // ─── Medication interactions ─────────────────────────────
  if (
    data.currentMedications.alphaBlockers.length > 0 &&
    data.currentMedications.fiveAlphaReductaseInhibitors.length > 0
  ) {
    flags.push({
      id: 'FLAG-MED-001',
      category: 'Medication Interaction',
      message: 'Patient on combination alpha-blocker and 5-alpha-reductase inhibitor therapy - monitor for hypotension and sexual side effects',
      priority: 'medium'
    });
  }

  if (data.currentMedications.anticholinergics.length > 0 && totalIPSS >= 20) {
    flags.push({
      id: 'FLAG-MED-002',
      category: 'Medication Interaction',
      message: 'Anticholinergic use with severe LUTS - risk of urinary retention, monitor closely',
      priority: 'high'
    });
  }

  // ─── Neurologic conditions ───────────────────────────────
  if (data.medicalHistory.neurologicConditions === 'yes') {
    flags.push({
      id: 'FLAG-NEURO-001',
      category: 'Neurogenic Bladder',
      message: `Neurological condition present: ${data.medicalHistory.neurologicConditionDetails || 'details not specified'} - consider neurogenic bladder evaluation`,
      priority: 'medium'
    });
  }

  // ─── Erectile dysfunction with urinary symptoms ──────────
  if (data.sexualHealth.erectileDysfunction === 'yes' && totalIPSS >= 8) {
    flags.push({
      id: 'FLAG-ED-001',
      category: 'Sexual Health',
      message: 'Erectile dysfunction with moderate-to-severe LUTS - consider shared pathophysiology assessment',
      priority: 'low'
    });
  }

  // ─── Unanswered IPSS questions ───────────────────────────
  const unanswered = scores.flatMap((score, i) =>
    score === null || score === undefined ? [i + 1] : []
  );
  if (unanswered.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete IPSS',
      message: `${unanswered.length} of 7 IPSS questions unanswered (${unanswered.join(', ')}) - no total score`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectAdditionalFlags };
