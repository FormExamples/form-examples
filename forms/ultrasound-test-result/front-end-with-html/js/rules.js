// Declarative four-axis grading rules for the Ultrasound Test Result.
//
// Faithful vanilla-JavaScript port of the SvelteKit engine modules
// `src/lib/engine/{classification-rules,severity-rules,completeness-rules,
// follow-up-rules,utils}.ts` (predicates only — display helpers live in
// `types.js`). Rule IDs, categories, and descriptions are stable and identical
// across every front-end and the back-end; rows mirror the
// `ultrasound_test_result_grade_rule` SQL table.
//
// The grader (`grader.js`) composes the four axis functions into the full
// `GradingResult`; `flags.js` raises the safety-critical flags independently.

/**
 * @typedef {import('./types.js').UltrasoundResult} UltrasoundResult
 * @typedef {import('./types.js').ResultClassification} ResultClassification
 * @typedef {import('./types.js').AbnormalitySeverity} AbnormalitySeverity
 * @typedef {import('./types.js').FollowUpUrgency} FollowUpUrgency
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

// ----------------------------------------------------------------------
// Structured-findings predicates (mirror `utils.ts`)
// ----------------------------------------------------------------------

/**
 * A critical finding (DVT present on venous Doppler, or an aneurysm such as a
 * ruptured / large abdominal aortic aneurysm) auto-escalates Axis D to
 * critical-alert. Sonographic signs of testicular torsion are likewise critical
 * and are captured via the narrative on a scrotum-testes examination. Mirrors
 * the back-end invariant.
 * @param {UltrasoundResult} r
 * @returns {boolean}
 */
function hasCriticalFinding(r) {
  return r.dvtPresent || r.aneurysm;
}

/**
 * Whether any structured abnormal finding is present.
 * @param {UltrasoundResult} r
 * @returns {boolean}
 */
function hasAnyAbnormalFinding(r) {
  return (
    r.massOrLesion ||
    r.cyst ||
    r.gallstones ||
    r.hydronephrosis ||
    r.freeFluid ||
    r.dvtPresent ||
    r.aneurysm ||
    r.organEnlargement ||
    // gradeSeverity independently grades a lesion >= 30mm as major from the
    // raw measurement, even when the massOrLesion checkbox itself is unset —
    // Axis A must agree.
    (r.largestLesionSizeMm !== null && r.largestLesionSizeMm >= 30)
  );
}

/**
 * Whether the report describes only incidental findings (no abnormal ones).
 * @param {UltrasoundResult} r
 * @returns {boolean}
 */
function hasOnlyIncidentalFinding(r) {
  return r.incidentalFinding && !hasAnyAbnormalFinding(r);
}

// ----------------------------------------------------------------------
// Axis A — result classification (mirrors `classification-rules.ts`)
// ----------------------------------------------------------------------

/**
 * Axis A — result classification.
 *
 * Determines the overall reporting conclusion:
 * - critical: a critical structured finding (DVT present / aneurysm) is present.
 * - inconclusive: the examination was non-diagnostic, or limited (body habitus)
 *   with no confident impression.
 * - abnormal: any abnormal structured finding is present.
 * - normal: no abnormal finding and an adequate examination.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 *
 * @param {UltrasoundResult} r
 * @returns {{ resultClassification: ResultClassification, firedRules: FiredRule[] }}
 */
function classifyResult(r) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  if (hasCriticalFinding(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'critical-finding',
      description:
        'A critical structured finding (DVT present or aneurysm) is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.examinationAdequacy === 'non-diagnostic') {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'non-diagnostic',
      description: 'Examination was non-diagnostic; classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  if (hasAnyAbnormalFinding(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'abnormal-finding',
      description: 'One or more abnormal structured findings are present; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (hasOnlyIncidentalFinding(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-02',
      axis: 'classification',
      category: 'incidental-finding',
      description: 'Only incidental finding(s) present; classified as abnormal (not a normal study).'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (r.examinationAdequacy === 'limited-body-habitus' && r.impression.trim() === '') {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-02',
      axis: 'classification',
      category: 'limited-no-impression',
      description:
        'Examination was limited by body habitus and no impression was recorded; classified as inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  // Nothing abnormal is recorded, but the evidence for a normal result is not all there.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-CLASS-INCOMPLETE-01',
      axis: 'classification',
      category: 'incomplete-report',
      description:
        'No abnormality is recorded, but the report is incomplete; result classification withheld.'
    });
    return { resultClassification: '', firedRules };
  }

  firedRules.push({
    ruleId: 'R-CLASS-NORMAL-01',
    axis: 'classification',
    category: 'no-abnormal-finding',
    description: 'No abnormal structured findings on an interpretable examination; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

// ----------------------------------------------------------------------
// Axis B — abnormality severity (mirrors `severity-rules.ts`)
// ----------------------------------------------------------------------

/**
 * Axis B — abnormality severity & structured-reporting category.
 *
 * Severity ladder (none → minor → moderate → major), grounded in RCR
 * actionable-reporting principles and structured-reporting systems such as
 * ACR TI-RADS (thyroid) and the breast U-classification:
 * - major: a critical finding, or a large lesion (>= 30 mm).
 * - moderate: an actionable abnormal finding (mass, gallstones, hydronephrosis,
 *   free fluid, organ enlargement) or a measurable lesion (10–29 mm).
 * - minor: a simple cyst or incidental-only findings.
 * - none: a normal study.
 *
 * The `reportingCategory` prefers any operator-entered structured-reporting
 * label (e.g. an ACR TI-RADS level or breast U-classification) and otherwise
 * falls back to a short derived structured label.
 *
 * @param {UltrasoundResult} r
 * @param {ResultClassification} classification
 * @returns {{ abnormalitySeverity: AbnormalitySeverity, reportingCategory: string,
 *             firedRules: FiredRule[] }}
 */
function gradeSeverity(r, classification) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  const size = r.largestLesionSizeMm;
  const entered = r.reportingCategory.trim();

  if (hasCriticalFinding(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'critical-finding',
      description: 'Critical finding present; abnormality severity graded major.'
    });
    return {
      abnormalitySeverity: 'major',
      reportingCategory: entered || 'critical-actionable',
      firedRules
    };
  }

  if (size !== null && size >= 30) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-02',
      axis: 'severity',
      category: 'large-lesion',
      description: 'Largest lesion is 30 mm or larger; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: entered || 'large-lesion', firedRules };
  }

  const actionable =
    r.massOrLesion ||
    r.gallstones ||
    r.hydronephrosis ||
    r.freeFluid ||
    r.organEnlargement;

  if (actionable) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'actionable-finding',
      description:
        'An actionable abnormal finding (mass, gallstones, hydronephrosis, free fluid, or organ enlargement) is present; severity graded moderate.'
    });
    const derived = size !== null && size >= 10 ? 'measurable-lesion' : 'actionable-finding';
    return { abnormalitySeverity: 'moderate', reportingCategory: entered || derived, firedRules };
  }

  if (r.cyst) {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-02',
      axis: 'severity',
      category: 'simple-cyst',
      description: 'A simple cyst is present with no other abnormal finding; severity graded minor.'
    });
    return { abnormalitySeverity: 'minor', reportingCategory: entered || 'simple-cyst', firedRules };
  }

  if (hasOnlyIncidentalFinding(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'incidental-finding',
      description: 'Incidental finding(s) only; abnormality severity graded minor.'
    });
    return { abnormalitySeverity: 'minor', reportingCategory: entered || 'incidental', firedRules };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-NONE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive study; abnormality severity not established.'
    });
    return {
      abnormalitySeverity: 'none',
      reportingCategory: entered || 'indeterminate',
      firedRules
    };
  }

  // No finding grades the severity, but the report is incomplete: "none" is not yet known.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-SEV-INCOMPLETE-01',
      axis: 'severity',
      category: 'incomplete-report',
      description:
        'No finding that grades severity is recorded, but the report is incomplete; severity withheld.'
    });
    return {
      abnormalitySeverity: '',
      reportingCategory: r.reportingCategory.trim(),
      firedRules
    };
  }

  firedRules.push({
    ruleId: 'R-SEV-NONE-01',
    axis: 'severity',
    category: 'no-abnormal-finding',
    description: 'No abnormal finding; abnormality severity graded none.'
  });
  return { abnormalitySeverity: 'none', reportingCategory: entered || 'normal', firedRules };
}

// ----------------------------------------------------------------------
// Axis C — report completeness (mirrors `completeness-rules.ts`)
// ----------------------------------------------------------------------

/**
 * The five mandatory report sections per RCR reporting standards:
 * clinical history, technique/adequacy, comparison, findings, and impression.
 *
 * @type {Array<{ ruleId: string, category: string, label: string,
 *                present: (r: UltrasoundResult) => boolean }>}
 */
const completenessSections = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => r.clinicalHistory.trim() !== ''
  },
  {
    ruleId: 'R-COMP-TECHNIQUE-01',
    category: 'technique',
    label: 'technique / adequacy',
    present: (r) => r.examinationAdequacy !== ''
  },
  {
    ruleId: 'R-COMP-COMPARISON-01',
    category: 'comparison',
    label: 'comparison with previous imaging',
    present: (r) => r.comparisonWithPrevious.trim() !== ''
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => r.findingsNarrative.trim() !== ''
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => r.impression.trim() !== ''
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0-100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 *
 * @param {UltrasoundResult} r
 * @returns {{ reportCompletenessPercent: number, firedRules: FiredRule[] }}
 */
function gradeCompleteness(r) {
  /** @type {FiredRule[]} */
  const firedRules = [];
  let presentCount = 0;

  for (const section of completenessSections) {
    if (section.present(r)) {
      presentCount += 1;
    } else {
      firedRules.push({
        ruleId: section.ruleId,
        axis: 'completeness',
        category: section.category,
        description: 'Mandatory report section missing: ' + section.label + '.'
      });
    }
  }

  const reportCompletenessPercent =
    Math.round((presentCount / completenessSections.length) * 100);
  return { reportCompletenessPercent, firedRules };
}

// ----------------------------------------------------------------------
// Axis D — follow-up urgency (mirrors `follow-up-rules.ts`)
// ----------------------------------------------------------------------

/**
 * Axis D — follow-up urgency, plus the target timeframe and recommended action.
 *
 * Escalation ladder (routine → recommended → urgent → critical-alert). A
 * critical finding (DVT present, ruptured / large AAA, sonographic signs of
 * testicular torsion) auto-escalates to critical-alert regardless of the other
 * axes (the safety invariant). The least-urgent band is chosen only when no
 * rule fires.
 *
 * @param {UltrasoundResult} r
 * @param {ResultClassification} classification
 * @param {AbnormalitySeverity} severity
 * @returns {{ followUpUrgency: FollowUpUrgency, targetTimeframe: string,
 *             recommendedAction: string, firedRules: FiredRule[] }}
 */
function gradeFollowUp(r, classification, severity) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  // ─── critical-alert: auto-escalation invariant ───
  if (hasCriticalFinding(r) || classification === 'critical') {
    firedRules.push({
      ruleId: 'R-FU-CRITICAL-01',
      axis: 'follow-up',
      category: 'critical-result',
      description:
        'Critical finding auto-escalates follow-up urgency to critical-alert regardless of the other axes.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'immediate',
      recommendedAction:
        'Communicate the critical result directly to the referrer now and document the conversation.',
      firedRules
    };
  }

  // ─── urgent ───
  if (severity === 'major') {
    firedRules.push({
      ruleId: 'R-FU-URGENT-01',
      axis: 'follow-up',
      category: 'major-abnormality',
      description: 'Major abnormality present; follow-up urgency graded urgent.'
    });
    return {
      followUpUrgency: 'urgent',
      targetTimeframe: 'within 24 hours',
      recommendedAction: 'Arrange urgent clinical review and expedite onward referral.',
      firedRules
    };
  }

  // ─── recommended ───
  if (severity === 'moderate') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-01',
      axis: 'follow-up',
      category: 'moderate-abnormality',
      description: 'Moderate abnormality present; follow-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 2 weeks',
      recommendedAction: 'Recommend follow-up imaging or specialist referral as clinically indicated.',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-02',
      axis: 'follow-up',
      category: 'inconclusive',
      description: 'Inconclusive study; repeat or alternative imaging recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 2 weeks',
      recommendedAction: 'Recommend repeat or alternative imaging to resolve the inconclusive study.',
      firedRules
    };
  }

  if (hasOnlyIncidentalFinding(r) || severity === 'minor') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-03',
      axis: 'follow-up',
      category: 'incidental-finding',
      description:
        'Incidental or minor finding; structured follow-up per incidental-findings guidance recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'per incidental-findings guidance',
      recommendedAction:
        'Manage the incidental / minor finding per the relevant structured incidental-findings pathway.',
      firedRules
    };
  }

  // Nothing abnormal is recorded, but the evidence for a normal result is not all there.
  if (missingForConclusion(r).length > 0) {
    firedRules.push({
      ruleId: 'R-FU-INCOMPLETE-01',
      axis: 'follow-up',
      category: 'incomplete-report',
      description:
        'No escalation rule fired, but the report is incomplete; follow-up advice withheld.'
    });
    return { followUpUrgency: '', targetTimeframe: '', recommendedAction: '', firedRules };
  }

  // ─── routine: least-urgent band, no rule fired ───
  firedRules.push({
    ruleId: 'R-FU-ROUTINE-01',
    axis: 'follow-up',
    category: 'normal',
    description: 'No escalation rule fired; routine follow-up only.'
  });
  return {
    followUpUrgency: 'routine',
    targetTimeframe: 'no specific follow-up',
    recommendedAction: 'No specific imaging follow-up required; manage per usual care.',
    firedRules
  };
}

/**
 * What a normal result rests on (spec section 3). History and comparison are not on the
 * list: a report without them is less complete, but its result still stands.
 */
const conclusionItems = [
  {
    label: 'examination adequacy',
    recorded: (r) => r.examinationAdequacy !== ''
  },
  {
    label: 'findings narrative',
    recorded: (r) => r.findingsNarrative.trim() !== ''
  },
  {
    label: 'impression',
    recorded: (r) => r.impression.trim() !== ''
  }
];

/**
 * Labels of the items still to be recorded before the report can support a normal result.
 * @returns {string[]}
 */
function missingForConclusion(r) {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}

export { hasCriticalFinding, hasAnyAbnormalFinding, hasOnlyIncidentalFinding, classifyResult, gradeSeverity, gradeCompleteness, missingForConclusion, gradeFollowUp };
