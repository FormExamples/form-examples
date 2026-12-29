// Declarative four-axis grading rules for the Coagulation Test Result.
//
// Faithful vanilla-JavaScript port of the SvelteKit engine modules
// `src/lib/engine/{classification-rules,severity-rules,completeness-rules,
// follow-up-rules,utils}.ts` (predicates only — display helpers live in
// `types.js`). Rule IDs, categories, and descriptions are stable and identical
// across every front-end and the back-end; rows mirror the
// `coagulation_test_result_grade_rule` SQL table.
//
// The grader (`grader.js`) composes the four axis functions into the full
// `GradingResult`; `flags.js` raises the safety-critical flags independently.

/**
 * @typedef {import('./types.js').CoagulationResult} CoagulationResult
 * @typedef {import('./types.js').ResultClassification} ResultClassification
 * @typedef {import('./types.js').AbnormalitySeverity} AbnormalitySeverity
 * @typedef {import('./types.js').FollowUpUrgency} FollowUpUrgency
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

// ----------------------------------------------------------------------
// Critical-value and abnormality predicates (mirror `utils.ts`)
// ----------------------------------------------------------------------

// Limits match sql/04_create_table_coagulation_test_result.sql.
const limits = {
  prothrombinTimeSeconds: 300, inr: 50,
  activatedPartialThromboplastinTimeSeconds: 300, apttRatio: 50,
  fibrinogenGL: 50, dDimer: 1000000, thrombinTimeSeconds: 300
};
const assays = Object.keys(limits);

function recorded(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validAssay(r, key) {
  const value = r[key];
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= limits[key];
}

function invalidAssays(r) {
  return assays.filter((key) => {
    const value = r[key];
    if (value == null || (typeof value === 'string' && !recorded(value))) return false;
    return !validAssay(r, key);
  });
}

function hasAnyResultValue(r) {
  return assays.some((key) => validAssay(r, key)) || recorded(r.factorAssays);
}

function prolongedAptt(r) {
  return (validAssay(r, 'activatedPartialThromboplastinTimeSeconds') && r.activatedPartialThromboplastinTimeSeconds > 40)
    || (validAssay(r, 'apttRatio') && r.apttRatio > 1.2);
}

function otherAbnormality(r) {
  return (validAssay(r, 'prothrombinTimeSeconds') && r.prothrombinTimeSeconds > 14)
    || (validAssay(r, 'inr') && r.inr > 1.2)
    || (validAssay(r, 'fibrinogenGL') && (r.fibrinogenGL < 2 || r.fibrinogenGL > 4))
    || (validAssay(r, 'dDimer') && r.dDimer >= 500)
    || (validAssay(r, 'thrombinTimeSeconds') && r.thrombinTimeSeconds > 20);
}

function hasAnyAbnormalValue(r) {
  return prolongedAptt(r) || otherAbnormality(r);
}

function hasIsolatedApttProlongation(r) {
  return prolongedAptt(r) && validAssay(r, 'prothrombinTimeSeconds')
    && r.prothrombinTimeSeconds > 0 && !otherAbnormality(r) && invalidAssays(r).length === 0;
}

function hasDicPicture(r) {
  return validAssay(r, 'fibrinogenGL') && r.fibrinogenGL < 1.5
    && validAssay(r, 'dDimer') && r.dDimer >= 500
    && ((validAssay(r, 'prothrombinTimeSeconds') && r.prothrombinTimeSeconds > 14)
      || (validAssay(r, 'activatedPartialThromboplastinTimeSeconds') && r.activatedPartialThromboplastinTimeSeconds > 40));
}

function hasCriticalValue(r) {
  return r.criticalValuePresent === true || r.overallResultStatus === 'critical'
    || (validAssay(r, 'inr') && r.inr > 8)
    || (validAssay(r, 'fibrinogenGL') && r.fibrinogenGL < 1)
    || hasDicPicture(r);
}

/**
 * Whether the specimen condition compromises interpretation.
 * @param {CoagulationResult} r
 * @returns {boolean}
 */
function hasSpecimenQualityIssue(r) {
  return (
    r.specimenCondition === 'clotted' ||
    r.specimenCondition === 'underfilled' ||
    r.specimenCondition === 'haemolysed' ||
    r.specimenCondition === 'insufficient'
  );
}

// ----------------------------------------------------------------------
// Axis A — result classification (mirrors `classification-rules.ts`)
// ----------------------------------------------------------------------

/**
 * Axis A — result classification.
 *
 * Determines the overall reporting conclusion:
 * - critical: a critical (panic) value is present (INR > 8, fibrinogen < 1.0 g/L,
 *   a DIC picture, or an explicitly flagged critical value / status).
 * - inconclusive: the specimen condition compromises interpretation (clotted,
 *   underfilled, haemolysed, insufficient) regardless of the impression.
 * - abnormal: the reported status is abnormal, or any result value is outside
 *   its reference range.
 * - normal: a reported normal status with no abnormal value.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 * Rule IDs are stable and identical across every front-end and the back-end.
 *
 * @param {CoagulationResult} r
 * @returns {{ resultClassification: ResultClassification, firedRules: FiredRule[] }}
 */
function classifyResult(r) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  if (hasCriticalValue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'critical-value',
      description:
        'A critical value (INR > 8, fibrinogen < 1.0 g/L, a DIC picture, or a flagged critical result) is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  // Before the abnormal rule: a value from an unfit specimen may be an artefact of it.
  if (hasSpecimenQualityIssue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'specimen-quality',
      description:
        'Specimen condition compromises interpretation so the result is inconclusive.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }

  if (r.overallResultStatus === 'abnormal' || hasAnyAbnormalValue(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'abnormal-value',
      description:
        'The reported status is abnormal or one or more result values are outside the reference range; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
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
    category: 'no-abnormal-value',
    description:
      'No abnormal or critical result values on a satisfactory specimen; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

// ----------------------------------------------------------------------
// Axis B — abnormality severity (mirrors `severity-rules.ts`)
// ----------------------------------------------------------------------

/**
 * Axis B — abnormality severity & structured-reporting category.
 *
 * Severity ladder (none → minor → moderate → major), grounded in RCPath
 * actionable-reporting principles and BSH haemostasis structured-reporting
 * labels (anticoagulant-effect, DIC-picture, isolated-APTT-prolongation):
 * - major: a critical value, or a DIC picture.
 * - moderate: an actionable abnormal value outside the reference range.
 * - minor: a borderline anticoagulant effect with no other abnormality.
 * - none: a normal result.
 *
 * The `reportingCategory` is a short structured label suitable for downstream
 * structured-reporting workflows.
 *
 * @param {CoagulationResult} r
 * @param {ResultClassification} classification
 * @returns {{ abnormalitySeverity: AbnormalitySeverity, reportingCategory: string,
 *             firedRules: FiredRule[] }}
 */
function gradeSeverity(r, classification) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  if (hasDicPicture(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-02',
      axis: 'severity',
      category: 'dic-picture',
      description:
        'A DIC picture (low fibrinogen, raised D-dimer, and prolonged PT/APTT) is present; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'DIC-picture', firedRules };
  }

  if (hasCriticalValue(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'critical-value',
      description: 'Critical value present; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'critical-actionable', firedRules };
  }

  if (hasIsolatedApttProlongation(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-02',
      axis: 'severity',
      category: 'isolated-aptt-prolongation',
      description:
        'An isolated APTT prolongation (with a normal PT/INR) is present; severity graded moderate.'
    });
    return {
      abnormalitySeverity: 'moderate',
      reportingCategory: 'isolated-APTT-prolongation',
      firedRules
    };
  }

  if (r.overallResultStatus === 'abnormal' || hasAnyAbnormalValue(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'actionable-value',
      description:
        'One or more result values are outside the reference range; severity graded moderate.'
    });
    const category = r.onAnticoagulant ? 'anticoagulant-effect' : 'abnormal-haemostasis';
    return { abnormalitySeverity: 'moderate', reportingCategory: category, firedRules };
  }

  if (r.onAnticoagulant && classification === 'normal') {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'anticoagulant-effect',
      description:
        'Anticoagulant therapy recorded. Verify the agent and treatment target separately.'
    });
    return { abnormalitySeverity: 'minor', reportingCategory: 'anticoagulant-effect', firedRules };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-INDETERMINATE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive result; abnormality severity not established.'
    });
    return { abnormalitySeverity: '', reportingCategory: 'indeterminate', firedRules };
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
      reportingCategory: '',
      firedRules
    };
  }

  firedRules.push({
    ruleId: 'R-SEV-NONE-01',
    axis: 'severity',
    category: 'no-abnormal-value',
    description: 'No abnormal value; abnormality severity graded none.'
  });
  return { abnormalitySeverity: 'none', reportingCategory: 'normal-haemostasis', firedRules };
}

// ----------------------------------------------------------------------
// Axis C — report completeness (mirrors `completeness-rules.ts`)
// ----------------------------------------------------------------------

/**
 * The five mandatory report sections per RCPath / BSH reporting standards:
 * clinical history, result values, comparison, findings, and impression.
 *
 * @type {Array<{ ruleId: string, category: string, label: string,
 *                present: (r: CoagulationResult) => boolean }>}
 */
const completenessSections = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => recorded(r.clinicalHistory)
  },
  {
    ruleId: 'R-COMP-RESULT-VALUES-01',
    category: 'result-values',
    label: 'result values',
    present: (r) => hasAnyResultValue(r)
  },
  {
    ruleId: 'R-COMP-COMPARISON-01',
    category: 'comparison',
    label: 'comparison with previous results',
    present: (r) => recorded(r.comparisonWithPrevious)
  },
  {
    ruleId: 'R-COMP-FINDINGS-01',
    category: 'findings',
    label: 'findings narrative',
    present: (r) => recorded(r.findingsNarrative)
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => recorded(r.impression)
  }
];

/**
 * Axis C — report completeness.
 *
 * Returns the percentage (0-100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 *
 * @param {CoagulationResult} r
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
 * critical value auto-escalates to critical-alert regardless of the other axes
 * (the safety invariant). The least-urgent band is chosen only when no rule
 * fires.
 *
 * @param {CoagulationResult} r
 * @param {ResultClassification} classification
 * @param {AbnormalitySeverity} severity
 * @returns {{ followUpUrgency: FollowUpUrgency, targetTimeframe: string,
 *             recommendedAction: string, firedRules: FiredRule[] }}
 */
function gradeFollowUp(r, classification, severity) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  // ─── critical-alert: auto-escalation invariant ───
  if (hasCriticalValue(r) || classification === 'critical') {
    firedRules.push({
      ruleId: 'R-FU-CRITICAL-01',
      axis: 'follow-up',
      category: 'critical-result',
      description:
        'Critical value auto-escalates follow-up urgency to critical-alert regardless of the other axes.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'immediate',
      recommendedAction:
        'Communicate the critical result directly to the referrer now, consider reversal / replacement therapy, and document the conversation.',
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
  // The isolated-APTT-prolongation check must run before the generic
  // `severity === 'moderate'` branch below: gradeSeverity's own R-SEV-
  // MODERATE-02 already grades every isolated-APTT case 'moderate' (mirroring
  // the same specific-before-generic precedence gradeSeverity uses for its
  // R-SEV-MODERATE-02 vs R-SEV-MODERATE-01), so the generic branch would
  // otherwise always intercept first and this dedicated, more actionable
  // recommendation (mixing studies / factor or inhibitor work-up) would
  // never be reachable.
  if (hasIsolatedApttProlongation(r)) {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-03',
      axis: 'follow-up',
      category: 'isolated-aptt-prolongation',
      description:
        'Isolated APTT prolongation; mixing studies / factor or inhibitor work-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 2 weeks',
      recommendedAction:
        'Recommend mixing studies and factor / inhibitor work-up to characterise the isolated APTT prolongation.',
      firedRules
    };
  }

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
      recommendedAction: 'Recommend repeat testing or specialist referral as clinically indicated.',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-02',
      axis: 'follow-up',
      category: 'inconclusive',
      description: 'Inconclusive result; repeat sampling recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'within 2 weeks',
      recommendedAction: 'Recommend a repeat specimen to resolve the inconclusive result.',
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
    recommendedAction: 'No specific follow-up required; manage per usual care.',
    firedRules
  };
}

/**
 * What a normal result rests on (spec section 3). History and comparison are not on the
 * list: a report without them is less complete, but its result still stands.
 */
const conclusionItems = [
  {
    label: 'specimen condition',
    recorded: (r) => r.specimenCondition === 'satisfactory' || hasSpecimenQualityIssue(r)
  },
  {
    label: 'result values',
    recorded: (r) => hasAnyResultValue(r)
  },
  {
    label: 'overall result status',
    recorded: (r) => ['normal', 'abnormal', 'critical'].includes(r.overallResultStatus)
  },
  {
    label: 'findings narrative',
    recorded: (r) => recorded(r.findingsNarrative)
  },
  {
    label: 'impression',
    recorded: (r) => recorded(r.impression)
  }
];

/**
 * Labels of the items still to be recorded before the report can support a normal result.
 * @returns {string[]}
 */
function missingForConclusion(r) {
  const missing = conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
  const invalid = invalidAssays(r);
  if (invalid.length) missing.push(`valid measurements (${invalid.join(', ')})`);
  return missing;
}

export { recorded, hasCriticalValue, hasDicPicture, hasAnyAbnormalValue, hasIsolatedApttProlongation, hasAnyResultValue, hasSpecimenQualityIssue, classifyResult, gradeSeverity, gradeCompleteness, missingForConclusion, gradeFollowUp };
