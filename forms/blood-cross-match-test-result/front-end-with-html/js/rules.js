// Four-axis grading rules for the blood cross-match test result.
//
// Faithful vanilla-JS port of the SvelteKit engine modules:
// - structured-findings predicates (src/lib/engine/utils.ts),
// - Axis A result classification (src/lib/engine/classification-rules.ts),
// - Axis B abnormality severity (src/lib/engine/severity-rules.ts),
// - Axis C report completeness (src/lib/engine/completeness-rules.ts),
// - Axis D follow-up urgency (src/lib/engine/follow-up-rules.ts).
//
// Rule IDs are stable and identical across every front-end and the back-end.

/**
 * @typedef {import('./types.js').BloodCrossMatchResult} BloodCrossMatchResult
 * @typedef {import('./types.js').FiredRule} FiredRule
 */

// ──────────────────────────────────────────────
// Structured-findings predicates
// ──────────────────────────────────────────────

/**
 * A critical result auto-escalates Axis D to critical-alert and raises the
 * critical-result-alert plus discrepancy-with-request flags. A reported critical
 * status is sufficient even when the structured findings appear normal.
 *
 * @param {BloodCrossMatchResult} r
 * @returns {boolean}
 */
function hasCriticalResult(r) {
  return (
    r.overallResultStatus === 'critical' ||
    r.crossmatchResult === 'incompatible' ||
    r.antibodyScreenResult === 'positive' ||
    isAboDiscrepancy(r) ||
    isTwoSampleRuleUnmet(r)
  );
}

/**
 * Whether an ABO discrepancy (historical-group non-concordance) is recorded.
 * @param {BloodCrossMatchResult} r
 * @returns {boolean}
 */
function isAboDiscrepancy(r) {
  return !!r.aboGroup?.trim() && r.historicalGroupConcordant !== true;
}

/**
 * Whether the two-sample (group-check) rule was not satisfied before issue.
 * @param {BloodCrossMatchResult} r
 * @returns {boolean}
 */
function isTwoSampleRuleUnmet(r) {
  // Only meaningful once grouping / crossmatch testing is under way.
  return r.twoSampleRuleMet !== true && (!!r.aboGroup?.trim() || !!r.crossmatchResult?.trim());
}

/**
 * Whether any abnormal structured finding is present.
 * @param {BloodCrossMatchResult} r
 * @returns {boolean}
 */
function hasAnyAbnormalFinding(r) {
  return (
    r.crossmatchResult === 'incompatible' ||
    r.antibodyScreenResult === 'positive' ||
    isAboDiscrepancy(r) ||
    isTwoSampleRuleUnmet(r) ||
    r.overallResultStatus === 'abnormal' ||
    insufficientUnits(r) ||
    // gradeSeverity independently grades special component requirements on
    // a not-yet-compatible crossmatch as minor — Axis A must agree.
    (!!r.specialRequirements?.trim() && r.crossmatchResult !== 'compatible')
  );
}

function validUnitCount(value) {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 50;
}

/** Unit availability applies to a compatibility claim, never to a group and screen alone. */
function claimsUnits(r) {
  return r.crossmatchResult === 'compatible' || r.crossmatchResult === 'electronic-issue';
}

function insufficientUnits(r) {
  if (!claimsUnits(r) || !validUnitCount(r.unitsAvailable)) return false;
  return r.unitsAvailable === 0 ||
    (validUnitCount(r.unitsCrossmatched) && r.unitsAvailable < r.unitsCrossmatched);
}

// ──────────────────────────────────────────────
// Axis A — result classification
// ──────────────────────────────────────────────

/**
 * Determines the overall compatibility conclusion:
 * - critical: an identity check failed or the reporter marked the result critical.
 * - abnormal: a positive screen, incompatible crossmatch, other abnormal
 *   finding or reported abnormal status.
 * - inconclusive: crossmatch not performed and grouping incomplete, with no
 *   confident impression recorded.
 * - normal: a complete, concordant work-up for the recorded test.
 * - '' (shown as Incomplete): nothing abnormal is recorded, but an item a normal
 *   result rests on is missing.
 *
 * Returns the classification plus the audit-trail rules that fired.
 *
 * @param {BloodCrossMatchResult} r
 * @returns {{ resultClassification: import('./types.js').ResultClassification, firedRules: FiredRule[] }}
 */
function classifyResult(r) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  if (isAboDiscrepancy(r) || isTwoSampleRuleUnmet(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-01',
      axis: 'classification',
      category: 'identity-safety',
      description:
        'An ABO discrepancy (historical-group non-concordance) or an unmet two-sample group-check rule is present; classified as critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.overallResultStatus === 'critical') {
    firedRules.push({
      ruleId: 'R-CLASS-CRITICAL-02',
      axis: 'classification',
      category: 'critical-result',
      description: 'The reporter marked the result critical.'
    });
    return { resultClassification: 'critical', firedRules };
  }

  if (r.crossmatchResult === 'incompatible' || r.antibodyScreenResult === 'positive') {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-01',
      axis: 'classification',
      category: 'incompatible-or-antibodies',
      description:
        'An incompatible crossmatch or a positive antibody screen is present. The result is abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (hasAnyAbnormalFinding(r)) {
    firedRules.push({
      ruleId: 'R-CLASS-ABNORMAL-02',
      axis: 'classification',
      category: 'abnormal-finding',
      description:
        'An abnormal structured finding (e.g. insufficient compatible units) is present; classified as abnormal.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }

  if (
    r.crossmatchResult === 'not-performed' &&
    !r.aboGroup?.trim() &&
    !r.impression?.trim()
  ) {
    firedRules.push({
      ruleId: 'R-CLASS-INCONCLUSIVE-01',
      axis: 'classification',
      category: 'incomplete-workup',
      description:
        'Crossmatch not performed and grouping incomplete with no impression recorded; classified as inconclusive.'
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
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description:
      r.crossmatchResult === 'not-performed' ? 'Group and screen complete. Unit compatibility was not tested.' : 'Compatible result on a complete, concordant work-up with no critical result; classified as normal.'
  });
  return { resultClassification: 'normal', firedRules };
}

// ──────────────────────────────────────────────
// Axis B — abnormality severity & structured-reporting category
// ──────────────────────────────────────────────

/**
 * Severity ladder (none → minor → moderate → major), grounded in BSH
 * pre-transfusion compatibility guidance and SHOT identity-safety priorities:
 * - major: failed identity checks, incompatible crossmatch or reported critical status.
 * - moderate: positive antibody screen or insufficient compatible units.
 * - minor: a minor administrative shortfall (e.g. a special requirement noted
 *   without a confirmed crossmatch).
 * - none: a compatible result with no abnormal finding.
 *
 * The `reportingCategory` is a short structured label suitable for downstream
 * compatibility-status / antibody-significance reporting workflows.
 *
 * @param {BloodCrossMatchResult} r
 * @param {import('./types.js').ResultClassification} classification
 * @returns {{ abnormalitySeverity: import('./types.js').AbnormalitySeverity, reportingCategory: string, firedRules: FiredRule[] }}
 */
function gradeSeverity(r, classification) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  if (isAboDiscrepancy(r) || isTwoSampleRuleUnmet(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-01',
      axis: 'severity',
      category: 'identity-safety',
      description:
        'An ABO discrepancy or unmet two-sample rule is present; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'identity-safety-event', firedRules };
  }

  if (r.crossmatchResult === 'incompatible') {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-02',
      axis: 'severity',
      category: 'incompatible-crossmatch',
      description: 'Crossmatch is incompatible; abnormality severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'incompatible', firedRules };
  }

  if (r.overallResultStatus === 'critical') {
    firedRules.push({
      ruleId: 'R-SEV-MAJOR-03',
      axis: 'severity',
      category: 'reported-critical',
      description: 'The reporter marked the result critical. Severity graded major.'
    });
    return { abnormalitySeverity: 'major', reportingCategory: 'reported-critical', firedRules };
  }

  if (r.antibodyScreenResult === 'positive') {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-01',
      axis: 'severity',
      category: 'positive-antibody-screen',
      description:
        'Positive antibody screen. Check antibody identification and clinical significance. Severity graded moderate.'
    });
    return {
      abnormalitySeverity: 'moderate',
      reportingCategory: 'positive-antibody-screen',
      firedRules
    };
  }

  if (insufficientUnits(r)) {
    firedRules.push({
      ruleId: 'R-SEV-MODERATE-02',
      axis: 'severity',
      category: 'insufficient-units',
      description:
        'Fewer compatible units are available than were crossmatched; severity graded moderate.'
    });
    return { abnormalitySeverity: 'moderate', reportingCategory: 'insufficient-units', firedRules };
  }

  if (r.specialRequirements?.trim() && r.crossmatchResult !== 'compatible') {
    firedRules.push({
      ruleId: 'R-SEV-MINOR-01',
      axis: 'severity',
      category: 'special-requirement',
      description:
        'A special component requirement is noted without a confirmed compatible crossmatch; severity graded minor.'
    });
    return { abnormalitySeverity: 'minor', reportingCategory: 'special-requirement', firedRules };
  }

  if (r.overallResultStatus === 'abnormal') {
    firedRules.push({
      ruleId: 'R-SEV-REPORTED-01',
      axis: 'severity',
      category: 'reported-abnormal',
      description: 'The reporter marked the result abnormal. Severity is not established.'
    });
    return { abnormalitySeverity: '', reportingCategory: 'reported-abnormal', firedRules };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-SEV-NONE-02',
      axis: 'severity',
      category: 'inconclusive',
      description: 'Inconclusive work-up; abnormality severity not established.'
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
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description: 'No abnormal finding; abnormality severity graded none.'
  });
  return { abnormalitySeverity: 'none', reportingCategory: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible', firedRules };
}

// ──────────────────────────────────────────────
// Axis C — report completeness
// ──────────────────────────────────────────────

/**
 * The five mandatory report sections per BSH pre-transfusion compatibility
 * reporting: clinical history, grouping, antibody screen, crossmatch, and
 * impression.
 *
 * @type {{ ruleId: string, category: string, label: string, present: (r: BloodCrossMatchResult) => boolean }[]}
 */
const completenessSections = [
  {
    ruleId: 'R-COMP-HISTORY-01',
    category: 'history',
    label: 'clinical history',
    present: (r) => !!r.clinicalHistory?.trim()
  },
  {
    ruleId: 'R-COMP-GROUPING-01',
    category: 'grouping',
    label: 'ABO / RhD grouping',
    present: (r) => ['a', 'b', 'ab', 'o'].includes(r.aboGroup) && ['negative', 'positive'].includes(r.rhdGroup)
  },
  {
    ruleId: 'R-COMP-ANTIBODY-01',
    category: 'antibody-screen',
    label: 'antibody screen',
    present: (r) => ['negative', 'positive'].includes(r.antibodyScreenResult)
  },
  {
    ruleId: 'R-COMP-CROSSMATCH-01',
    category: 'crossmatch',
    label: 'crossmatch / compatibility outcome',
    present: (r) => ['compatible', 'incompatible', 'electronic-issue', 'not-performed'].includes(r.crossmatchResult)
  },
  {
    ruleId: 'R-COMP-IMPRESSION-01',
    category: 'impression',
    label: 'impression',
    present: (r) => !!r.impression?.trim()
  }
];

/**
 * Returns the percentage (0-100, rounded) of mandatory report sections that
 * are present, plus an audit-trail rule for each missing section.
 *
 * @param {BloodCrossMatchResult} r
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

// ──────────────────────────────────────────────
// Axis D — follow-up urgency
// ──────────────────────────────────────────────

/**
 * Follow-up urgency, plus the target timeframe and recommended action.
 *
 * Escalation ladder (routine → recommended → urgent → critical-alert). A
 * critical finding or reported critical status auto-escalates to critical-alert
 * regardless of the other axes (the safety invariant). The least-urgent band is
 * chosen only when no rule fires.
 *
 * @param {BloodCrossMatchResult} r
 * @param {import('./types.js').ResultClassification} classification
 * @param {import('./types.js').AbnormalitySeverity} severity
 * @returns {{ followUpUrgency: import('./types.js').FollowUpUrgency, targetTimeframe: string, recommendedAction: string, firedRules: FiredRule[] }}
 */
function gradeFollowUp(r, classification, severity) {
  /** @type {FiredRule[]} */
  const firedRules = [];

  // ─── critical-alert: auto-escalation invariant ───
  if (hasCriticalResult(r) || classification === 'critical') {
    firedRules.push({
      ruleId: 'R-FU-CRITICAL-01',
      axis: 'follow-up',
      category: 'critical-result',
      description:
        'A critical finding or a reported critical status escalates follow-up to critical-alert.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'immediate',
      recommendedAction:
        'Communicate the critical result directly to the requester now, withhold issue until resolved, and document the conversation.',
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
      targetTimeframe: 'within 1 hour',
      recommendedAction:
        'Escalate to the consultant haematologist and expedite resolution before issue.',
      firedRules
    };
  }

  // ─── recommended ───
  if (severity === 'moderate' || insufficientUnits(r)) {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-01',
      axis: 'follow-up',
      category: 'moderate-abnormality',
      description: 'Moderate abnormality present; follow-up recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction:
        'Review the shortfall with the transfusion laboratory before issue.',
      firedRules
    };
  }

  if (classification === 'inconclusive') {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-02',
      axis: 'follow-up',
      category: 'inconclusive',
      description: 'Inconclusive work-up; repeat or complete testing recommended.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction:
        'Recommend a repeat sample or completion of testing to resolve the inconclusive work-up.',
      firedRules
    };
  }

  // A request for units is still outstanding after grouping and screening alone.
  const untested = r.crossmatchResult === 'not-performed';
  if (classification === 'abnormal' ||
      (untested && (r.requestType === 'crossmatch' || r.requestType === 'emergency-issue'))) {
    firedRules.push({
      ruleId: 'R-FU-RECOMMENDED-03',
      axis: 'follow-up',
      category: 'review',
      description: 'Review the findings and confirm compatibility before issue.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'before issue',
      recommendedAction: untested
        ? 'Group and screen only: no unit has been shown to be compatible. Review the request and complete the required checks before issue.'
        : 'Review the abnormal result and any special requirements before issue.',
      firedRules
    };
  }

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
    category: r.crossmatchResult === 'not-performed' ? 'group-and-screen-only' : 'compatible',
    description: 'No escalation rule fired; routine follow-up only.'
  });
  return {
    followUpUrgency: 'routine',
    targetTimeframe: 'no specific follow-up',
    recommendedAction:
      r.crossmatchResult === 'not-performed'
        ? 'Group and screen only: no unit has been shown to be compatible. Crossmatch before issue, or use electronic issue where local criteria are met.'
        : 'Issue compatible units per the standard transfusion pathway; manage per usual care.',
    firedRules
  };
}

/**
 * What a normal result rests on (spec section 3). History and comparison are not on the
 * list: a report without them is less complete, but its result still stands.
 */
const conclusionItems = [
  {
    label: 'ABO and RhD group',
    recorded: (r) => ['a', 'b', 'ab', 'o'].includes(r.aboGroup) && ['negative', 'positive'].includes(r.rhdGroup)
  },
  {
    label: 'antibody screen',
    recorded: (r) => ['negative', 'positive'].includes(r.antibodyScreenResult)
  },
  {
    label: 'crossmatch outcome',
    recorded: (r) => ['compatible', 'incompatible', 'electronic-issue', 'not-performed'].includes(r.crossmatchResult)
  },
  {
    label: 'component',
    recorded: (r) => !claimsUnits(r) || ['red-cells', 'platelets', 'fresh-frozen-plasma', 'cryoprecipitate'].includes(r.component)
  },
  {
    label: 'positive count of units crossmatched',
    recorded: (r) => r.crossmatchResult !== 'compatible' ||
      (validUnitCount(r.unitsCrossmatched) && r.unitsCrossmatched > 0)
  },
  {
    label: 'units available',
    recorded: (r) => !claimsUnits(r) || validUnitCount(r.unitsAvailable)
  },
  {
    label: 'impression',
    recorded: (r) => !!r.impression?.trim()
  }
];

/**
 * Labels of the items still to be recorded before the report can support a normal result.
 * @returns {string[]}
 */
function missingForConclusion(r) {
  return conclusionItems.filter((item) => !item.recorded(r)).map((item) => item.label);
}

export { claimsUnits, validUnitCount, hasCriticalResult, isAboDiscrepancy, isTwoSampleRuleUnmet, hasAnyAbnormalFinding, insufficientUnits, classifyResult, gradeSeverity, gradeCompleteness, missingForConclusion, gradeFollowUp };
