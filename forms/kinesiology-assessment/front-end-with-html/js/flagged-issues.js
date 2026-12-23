import { scorePatterns } from './fms-rules.js';

// Flagged-issue detection. Independent of the FMS total score (which the
// grader computes), this module raises clinician-facing flags for:
//   - Pain during any movement (high)
//   - Inability (score 1) on any pattern (medium)
//   - Asymmetry between left/right scores (>1: high; ==1: medium)
//   - Clearing-test failures (shoulder, trunk flexion, trunk extension; high)
//   - Patient-reported severe current pain (high)
//   - Total FMS at or below threshold of 14 (medium)

/**
 * @typedef {import('./types.js').AssessmentData} AssessmentData
 * @typedef {import('./types.js').AdditionalFlag} AdditionalFlag
 */

function detectAdditionalFlags(data) {
  /** @type {AdditionalFlag[]} */
  const flags = [];
  const p = data.fmsPatterns;

  const patternNames = [
    ['Deep Squat', p.deepSquat],
    ['Hurdle Step', p.hurdleStep],
    ['In-Line Lunge', p.inLineLunge],
    ['Shoulder Mobility', p.shoulderMobility],
    ['Active Straight Leg Raise', p.activeStraightLegRaise],
    ['Trunk Stability Push-Up', p.trunkStabilityPushUp],
    ['Rotary Stability', p.rotaryStability]
  ];

  // ─── Pain during any movement ────────────────────────────
  for (const [name, pattern] of patternNames) {
    if (pattern.painDuringMovement) {
      flags.push({
        id: `FLAG-PAIN-${name.replace(/\s+/g, '-').toUpperCase()}`,
        category: 'Pain During Movement',
        message: `Pain reported during ${name} - requires further clinical evaluation before exercise prescription`,
        priority: 'high'
      });
    }
  }

  // ─── Score of 1 on any pattern (inability) ───────────────
  const patternScores = scorePatterns(p);
  for (const { definition, score } of patternScores) {
    if (score === 1) {
      flags.push({
        id: `FLAG-INABILITY-${definition.pattern.replace(/\s+/g, '-').toUpperCase()}`,
        category: 'Movement Limitation',
        message: `Unable to perform ${definition.pattern} pattern - corrective exercise programme recommended`,
        priority: 'medium'
      });
    }
  }

  // ─── Asymmetries ────────────────────────────────────────
  const bilateralPatterns = [
    ['Hurdle Step', p.hurdleStep],
    ['In-Line Lunge', p.inLineLunge],
    ['Shoulder Mobility', p.shoulderMobility],
    ['Active Straight Leg Raise', p.activeStraightLegRaise],
    ['Rotary Stability', p.rotaryStability]
  ];

  for (const [name, pattern] of bilateralPatterns) {
    if (pattern.leftScore !== null && pattern.rightScore !== null) {
      const diff = Math.abs(pattern.leftScore - pattern.rightScore);
      if (diff > 1) {
        flags.push({
          id: `FLAG-ASYMMETRY-${name.replace(/\s+/g, '-').toUpperCase()}`,
          category: 'Significant Asymmetry',
          message: `${name}: left-right difference of ${diff} points (L:${pattern.leftScore}, R:${pattern.rightScore}) - address asymmetry before progressive loading`,
          priority: 'high'
        });
      } else if (diff === 1) {
        flags.push({
          id: `FLAG-ASYMMETRY-${name.replace(/\s+/g, '-').toUpperCase()}`,
          category: 'Mild Asymmetry',
          message: `${name}: left-right difference of 1 point (L:${pattern.leftScore}, R:${pattern.rightScore}) - monitor and address with corrective exercises`,
          priority: 'medium'
        });
      }
    }
  }

  // ─── Clearing-test failures ──────────────────────────────
  const ct = p.clearingTests;
  if (ct.shoulderClearingPain) {
    flags.push({
      id: 'FLAG-CLEARING-SHOULDER',
      category: 'Clearing Test Failure',
      message: 'Shoulder clearing test produced pain - refer for orthopedic evaluation before upper extremity training',
      priority: 'high'
    });
  }
  if (ct.trunkFlexionClearingPain) {
    flags.push({
      id: 'FLAG-CLEARING-TRUNK-FLEX',
      category: 'Clearing Test Failure',
      message: 'Trunk flexion clearing test produced pain - refer for spinal evaluation before trunk loading',
      priority: 'high'
    });
  }
  if (ct.trunkExtensionClearingPain) {
    flags.push({
      id: 'FLAG-CLEARING-TRUNK-EXT',
      category: 'Clearing Test Failure',
      message: 'Trunk extension clearing test produced pain - refer for spinal evaluation before extension activities',
      priority: 'high'
    });
  }

  // ─── Current pain level ─────────────────────────────────
  if (data.movementHistory.currentPain === 'severe') {
    flags.push({
      id: 'FLAG-CURRENT-PAIN',
      category: 'Current Pain',
      message: `Patient reports severe current pain: ${data.movementHistory.currentPainDetails || 'details not specified'} - medical clearance recommended before exercise`,
      priority: 'high'
    });
  }

  // ─── Incomplete screen ──────────────────────────────────
  const unscored = patternScores.filter((s) => !s.complete).map((s) => s.definition.pattern);
  if (unscored.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: `FMS incomplete - not fully scored: ${unscored.join(', ')}. No final total.`,
      priority: 'medium'
    });
  }

  // ─── Low total FMS score ────────────────────────────────
  // A lower score is worse: with patterns unscored, only the highest total still
  // possible can prove that it is low.
  const highestTotal = patternScores.reduce((sum, s) => sum + s.highest, 0);
  if (highestTotal <= 14) {
    flags.push({
      id: 'FLAG-LOW-TOTAL',
      category: 'Injury Risk',
      message: `FMS total score of ${unscored.length > 0 ? 'at most ' : ''}${highestTotal} is at or below injury risk threshold (14) - modify training intensity and address movement deficiencies`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}

export { detectAdditionalFlags };
