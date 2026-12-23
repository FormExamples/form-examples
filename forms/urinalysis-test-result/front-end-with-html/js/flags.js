import {
  hasCriticalFinding,
  hasSignificantGrowth,
  hasAnyAbnormalFinding,
  isDipstickPositive,
  missingForConclusion
} from './rules.js';

// Safety-critical flag detection for the Urinalysis Test Result.
//
// Faithful vanilla-JavaScript port of the SvelteKit engine module
// `src/lib/engine/flagged-issues.ts`. Detects flags independently of the four
// axes. Flag categories mirror
// `sql/07_create_table_urinalysis_test_result_grade_flag.sql`. Flags are
// returned sorted high → medium → low priority.

/**
 * @typedef {import('./types.js').UrinalysisResult} UrinalysisResult
 * @typedef {import('./types.js').Flag} Flag
 * @typedef {import('./types.js').FlagPriority} FlagPriority
 */

// Depends on rules.js (the structured-findings predicates), so it must load
// after it.

/**
 * Detect the safety-critical flags for a report.
 * @param {UrinalysisResult} r
 * @returns {Flag[]}
 */
function detectFlags(r) {
  /** @type {Flag[]} */
  const flags = [];

  // ─── critical-result-alert (auto-raised with a critical finding) ───
  if (hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-CRITICAL-RESULT-001',
      category: 'critical-result-alert',
      priority: 'high',
      description:
        'A critical finding (significant growth in pregnancy, critical organism, suspected urosepsis, or visible haematuria) is present.',
      suggestedAction:
        'Communicate the critical result to the requester immediately and document the communication.'
    });

    // critical result that has not yet been communicated
    if (!r.criticalResultCommunicated) {
      flags.push({
        flagId: 'F-CRITICAL-RESULT-002',
        category: 'critical-result-alert',
        priority: 'high',
        description: 'Critical finding present but the result has not been recorded as communicated.',
        suggestedAction: 'Contact the requester now and record who was informed, with date and time.'
      });
    }
  }

  // ─── abnormal-requiring-action (significant bacteriuria) ───
  if (hasSignificantGrowth(r) && !hasCriticalFinding(r)) {
    flags.push({
      flagId: 'F-ABNORMAL-ACTION-001',
      category: 'abnormal-requiring-action',
      priority: 'high',
      description: 'Significant bacteriuria on culture requiring timely action.',
      suggestedAction: 'Ensure the requester is alerted and treat per sensitivities / antimicrobial guidance.'
    });
  }

  // ─── urgent-referral (visible haematuria — NICE NG12 pathway) ───
  if (r.visibleHaematuria) {
    flags.push({
      flagId: 'F-URGENT-REFERRAL-001',
      category: 'urgent-referral',
      priority: 'medium',
      description: 'Visible haematuria is present and may warrant urgent referral.',
      suggestedAction: 'Consider an urgent suspected-cancer referral per NICE NG12.'
    });
  }

  // ─── inadequate-technique (contaminated / insufficient specimen) ───
  if (r.specimenCondition === 'insufficient' || r.specimenCondition === 'contaminated' || r.specimenCondition === 'delayed') {
    flags.push({
      flagId: 'F-INADEQUATE-TECHNIQUE-001',
      category: 'inadequate-technique',
      priority: r.specimenCondition === 'insufficient' ? 'high' : 'medium',
      description: `Specimen condition is ${r.specimenCondition}; diagnostic confidence may be reduced.`,
      suggestedAction: 'Consider repeating with a fresh, correctly-collected midstream specimen.'
    });
  }

  // ─── unexpected-finding (mixed growth likely contaminant) ───
  if (r.cultureResult === 'mixed-growth-likely-contaminant') {
    flags.push({
      flagId: 'F-UNEXPECTED-FINDING-001',
      category: 'unexpected-finding',
      priority: 'low',
      description: 'Mixed growth, likely contaminant; significance uncertain.',
      suggestedAction: 'Recommend a repeat specimen if clinically indicated to confirm significance.'
    });
  }

  // ─── incidental-finding (glucosuria) ───
  if (isDipstickPositive(r.glucose)) {
    flags.push({
      flagId: 'F-INCIDENTAL-FINDING-001',
      category: 'incidental-finding',
      priority: 'low',
      description: 'Glucosuria detected on dipstick (incidental finding).',
      suggestedAction: 'Consider screening for diabetes per the relevant pathway.'
    });
  }

  // ─── missing-impression ───
  if (r.impression.trim() === '') {
    flags.push({
      flagId: 'F-MISSING-IMPRESSION-001',
      category: 'missing-impression',
      priority: 'medium',
      description: 'No impression / conclusion has been recorded.',
      suggestedAction: 'Add an impression that answers the clinical question.'
    });
  }

  // ─── missing-measurement (significant growth but no colony count) ───
  if (hasSignificantGrowth(r) && r.colonyCountCfuMl.trim() === '') {
    flags.push({
      flagId: 'F-MISSING-MEASUREMENT-001',
      category: 'missing-measurement',
      priority: 'low',
      description: 'Significant growth reported but no colony count was recorded.',
      suggestedAction: 'Record the colony count (cfu/mL) to support the significance interpretation.'
    });
  }

  // ─── discrepancy-with-request (abnormal but no originating request) ───
  // Aligned with hasAnyAbnormalFinding, per this flag's own description
  // ("Abnormal findings are present") — UTI features alone was a strict
  // subset (significant growth, dipstick blood/protein/glucose, visible
  // haematuria, suspected urosepsis, a critical organism, or an abnormal/
  // critical overall status all went unflagged when unlinked).
  if (hasAnyAbnormalFinding(r) && r.originatingRequestReference.trim() === '') {
    flags.push({
      flagId: 'F-DISCREPANCY-001',
      category: 'discrepancy-with-request',
      priority: 'low',
      description: 'Abnormal findings are present but no originating request reference is recorded.',
      suggestedAction: 'Link the report to the originating request to support discrepancy review.'
    });
  }

  // ─── incomplete report: names what a normal result still needs ───
  const missing = missingForConclusion(r);
  if (missing.length > 0) {
    flags.push({
      flagId: 'F-INCOMPLETE-REPORT-001',
      category: 'other',
      priority: 'medium',
      description: `Report incomplete. Not recorded: ${missing.join('; ')}.`,
      suggestedAction:
        'Record the missing items. Until then a normal result is withheld, and any other result is provisional ("at least").'
    });
  }

  // Sort: high > medium > low
  /** @type {Record<FlagPriority, number>} */
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectFlags };
