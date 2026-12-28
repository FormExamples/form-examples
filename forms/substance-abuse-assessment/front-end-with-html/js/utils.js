// Utility helpers for the Substance Abuse Assessment form: BMI, AUDIT
// scoring, DAST scoring, risk-category derivation, and label/colour
// helpers. Mirrors `src/lib/engine/utils.ts` from the SvelteKit reference.

/** Calculate BMI from weight (kg) and height (cm). Returns null if invalid. */
function calculateBMI(weightKg, heightCm) {
  if (!weightKg || !heightCm || weightKg <= 0 || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

/** Get BMI category label. */
function bmiCategory(bmi) {
  if (bmi === null || bmi === undefined) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  if (bmi < 35) return 'Obese Class I';
  if (bmi < 40) return 'Obese Class II';
  return 'Obese Class III (Morbid)';
}

/**
 * Total a list of item points, where null means unanswered (never 0). The lowest
 * category needs every item answered; a higher one shows as soon as it is reached.
 * @returns {{ score: (number|null), minimumScore: number, category: string,
 *             provisional: boolean, unanswered: number[] }}
 */
function scoreScreen(
  points,
  itemMaximum,
  categoryOf
) {
  const unanswered = points.flatMap((p, i) => (p === null ? [i + 1] : []));
  const minimumScore = points.reduce((sum, p) => sum + (p ?? 0), 0);
  const reached = categoryOf(minimumScore);
  const complete = unanswered.length === 0;
  const withheld = !complete && reached === categoryOf(0);
  return {
    score: complete ? minimumScore : null,
    minimumScore,
    category: withheld ? '' : reached,
    provisional:
      !complete &&
      !withheld &&
      categoryOf(minimumScore + itemMaximum * unanswered.length) !== reached,
    unanswered
  };
}

/** Score for display: "N/40", "At least N/40", or "Incomplete". */
function scoreDisplay(score, minimumScore, outOf) {
  if (score !== null) return `${score}/${outOf}`;
  return minimumScore > 0 ? `At least ${minimumScore}/${outOf}` : 'Incomplete';
}

/** A category label, marked "At least" while an unanswered question could raise it. */
function provisionalLabel(label, provisional) {
  return provisional ? `At least: ${label}` : label;
}

/**
 * Score AUDIT (0-40). The WHO interview version skips Q2-Q8 when Q1 is "Never", and
 * Q4-Q8 when Q2 and Q3 both score 0, so blanks there score 0.
 */
function gradeAudit(q) {
  const points = [
    q.auditQ1Frequency,
    q.auditQ2TypicalQuantity,
    q.auditQ3BingeFrequency,
    q.auditQ4ImpairedControl,
    q.auditQ5FailedExpectations,
    q.auditQ6MorningDrinking,
    q.auditQ7Guilt,
    q.auditQ8Blackout,
    q.auditQ9Injury,
    q.auditQ10Concern
  ];
  const skippedFrom = points[0] === 0 ? 1 : points[1] === 0 && points[2] === 0 ? 3 : 8;
  return scoreScreen(
    points.map((p, i) => (p === null && i >= skippedFrom && i < 8 ? 0 : p)),
    4,
    auditRiskCategory
  );
}

/** Derive AUDIT risk category from total score. */
function auditRiskCategory(score) {
  if (score <= 7) return 'low-risk';
  if (score <= 15) return 'hazardous';
  if (score <= 19) return 'harmful';
  return 'dependence-likely';
}

/** AUDIT risk category label. */
function auditRiskLabel(category) {
  switch (category) {
    case 'low-risk': return 'Low Risk (0-7)';
    case 'hazardous': return 'Hazardous (8-15)';
    case 'harmful': return 'Harmful (16-19)';
    case 'dependence-likely': return 'Dependence Likely (20-40)';
    default: return 'Incomplete';
  }
}

/** Score DAST-10 (0-10): 1 point per "yes", except item 3, where "no" scores. */
function gradeDast(q) {
  const answers = [
    q.dastQ1NonMedicalUse,
    q.dastQ2PolyDrug,
    q.dastQ3AbleToStop,
    q.dastQ4Blackouts,
    q.dastQ5Guilt,
    q.dastQ6Complaints,
    q.dastQ7Neglect,
    q.dastQ8IllegalActivities,
    q.dastQ9Withdrawal,
    q.dastQ10MedicalProblems
  ];
  return scoreScreen(
    answers.map((a, i) => (a === '' ? null : a === (i === 2 ? 'no' : 'yes') ? 1 : 0)),
    1,
    dastRiskCategory
  );
}

/** Derive DAST-10 risk category from total score. */
function dastRiskCategory(score) {
  if (score === 0) return 'no-problems';
  if (score <= 2) return 'low';
  if (score <= 5) return 'moderate';
  if (score <= 8) return 'substantial';
  return 'severe';
}

/** DAST risk category label. */
function dastRiskLabel(category) {
  switch (category) {
    case 'no-problems': return 'No Problems (0)';
    case 'low': return 'Low Level (1-2)';
    case 'moderate': return 'Moderate Level (3-5)';
    case 'substantial': return 'Substantial Level (6-8)';
    case 'severe': return 'Severe Level (9-10)';
    default: return 'Incomplete';
  }
}

/** Overall risk level label. */
function riskLevelLabel(risk) {
  switch (risk) {
    case 'low': return 'Low Risk';
    case 'moderate': return 'Moderate Risk';
    case 'high': return 'High Risk';
    case 'critical': return 'Critical Risk';
    default: return 'Incomplete';
  }
}

/** Map overall risk level to a CSS class for the report badge. */
function riskLevelClass(risk) {
  switch (risk) {
    case 'low': return 'risk-low';
    case 'moderate': return 'risk-moderate';
    case 'high': return 'risk-high';
    case 'critical': return 'risk-critical';
    default: return '';
  }
}

/** Substance grade label. */
function substanceGradeLabel(grade) {
  switch (grade) {
    case 1: return 'Grade I — Minimal';
    case 2: return 'Grade II — Mild';
    case 3: return 'Grade III — Moderate';
    case 4: return 'Grade IV — Severe';
    default: return 'Grade ' + grade;
  }
}

/**
 * The unanswered questions that the overall risk depends on. Follow-up questions
 * count only when the question before them calls for them.
 * @returns {{ label: string, grade: number }[]}  grade: the highest its answer could reach
 */
function unansweredQuestions(d) {
  const missing = [];
  const need = (blank, label, grade) => {
    if (blank) missing.push({ label, grade });
  };

  const audit = gradeAudit(d.alcoholUseAudit);
  const auditMaximum = audit.minimumScore + 4 * audit.unanswered.length;
  const auditGrade = auditMaximum >= 20 ? 4 : auditMaximum >= 16 ? 3 : auditMaximum >= 8 ? 2 : 1;
  // Q6 and Q9 have rules of their own.
  const single = audit.unanswered.some((n) => n === 6 || n === 9) ? 3 : 1;
  need(
    audit.unanswered.length > 0,
    `AUDIT item(s) ${audit.unanswered.join(', ')}`,
    Math.max(auditGrade, single)
  );

  const dast = gradeDast(d.drugUseDast);
  const dastMaximum = dast.minimumScore + dast.unanswered.length;
  const dastGrade = dastMaximum >= 9 ? 4 : dastMaximum >= 6 ? 3 : dastMaximum >= 3 ? 2 : 1;
  // Q2 and Q8 have rules of their own.
  const singleDast = dast.unanswered.some((n) => n === 2 || n === 8) ? 3 : 1;
  need(
    dast.unanswered.length > 0,
    `DAST-10 item(s) ${dast.unanswered.join(', ')}`,
    Math.max(dastGrade, singleDast)
  );

  const use = d.substanceUseHistory;
  const neverUses =
    d.alcoholUseAudit.auditQ1Frequency === 0 && d.drugUseDast.dastQ1NonMedicalUse === 'no';
  need(!neverUses && use.frequencyOfUse === '', 'frequency of use', 3);
  need(!neverUses && use.durationOfUse === '', 'duration of use', 2);
  need(!neverUses && use.currentUseStatus === '', 'current use status', 2);
  need(use.ivDrugUse === '', 'intravenous drug use', 4);
  need(use.ivDrugUse === 'yes' && use.needleSharing === '', 'needle sharing', 4);

  const wd = d.withdrawalAssessment;
  need(wd.currentlyInWithdrawal === '', 'current withdrawal', 4);
  need(wd.seizureHistory === '', 'withdrawal seizures', 4);
  need(wd.deliriumTremensHistory === '', 'delirium tremens', 4);
  need(wd.hallucinations === '', 'hallucinations during withdrawal', 4);

  const mh = d.mentalHealthComorbidities;
  need(
    mh.suicidalIdeationCurrent !== 'yes' && mh.suicidalIdeationCurrent !== 'no',
    'current suicidal ideation',
    4
  );
  need(mh.previousSuicideAttempts === '', 'previous suicide attempts', 3);
  need(mh.depression === '', 'depression', 3);
  need(mh.depression === 'yes' && mh.depressionSeverity === '', 'depression severity', 3);
  need(mh.psychosis === '', 'psychosis', 3);
  need(mh.ptsd === '', 'PTSD', 2);

  const ph = d.physicalHealthImpact;
  need(ph.overdoseHistory === '', 'overdose history', 4);
  need(ph.liverDisease === '', 'liver disease', 3);
  need(ph.liverDisease === 'yes' && ph.liverDiseaseType === '', 'liver disease type', 3);
  need(ph.hivStatus === '', 'HIV status', 2);
  need(ph.hepatitisC === '', 'hepatitis C', 2);

  const sl = d.socialLegalImpact;
  need(sl.childrenSafeguardingConcerns === '', 'children safeguarding concerns', 4);
  need(sl.domesticViolence === '', 'domestic violence', 3);
  need(sl.housingStatus === '', 'housing', 3);
  need(sl.socialSupport === '', 'social support', 2);

  return missing;
}

export { calculateBMI, bmiCategory, gradeAudit, gradeDast, unansweredQuestions, scoreDisplay, provisionalLabel, auditRiskCategory, auditRiskLabel, dastRiskCategory, dastRiskLabel, riskLevelLabel, riskLevelClass, substanceGradeLabel };
