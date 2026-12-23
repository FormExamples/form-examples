// Emergency Department Triage Note grader. Pure functions: take an
// `AssessmentData` object, compute the supporting NEWS2 aggregate from the vital
// signs, evaluate the Manchester Triage System (MTS) discriminators, and assign
// the MTS priority level — the MOST URGENT (lowest-numbered) level any finding
// justifies.
//
// Classification algorithm (spec §4). This engine does NOT sum a total:
//   1. For patients aged 16 or over, score each vital-sign parameter 0-3 (NEWS2,
//      Scale 1); sum the supporting aggregate; note whether any single parameter
//      scored 3. NEWS2 does not apply under 16, so a child's vital signs are not
//      scored.
//   2. Evaluate MTS discriminators — the boolean flags plus derived
//      discriminators (ACVPU U/C/V/P, Glasgow Coma Scale < 15, SpO2 < 92,
//      pain-score bands). Each forces a minimum level.
//   3. Apply NEWS2 escalation: aggregate >= 7 OR any parameter == 3 forces at
//      least Level 2; aggregate 5-6 forces at least Level 3.
//   4. priorityLevel = the most urgent (lowest) level from steps 2 and 3.
//   5. With nothing fired, Level 4 (Standard), or Level 5 (Non-urgent) for a
//      fully normal, minimal presentation. Both are reassuring, so they need
//      every finding to be recorded and the vital signs to have been scored;
//      otherwise the level is withheld (null, "Incomplete").

import type {
  AssessmentData,
  FiredDiscriminator,
  PriorityLevel,
  Subscores,
  TriageResult
} from './types';
import {
  scoreRespiratoryRate,
  scoreSpo2,
  scoreOxygen,
  scoreBloodPressure,
  scorePulse,
  scoreConsciousness,
  scoreTemperature,
  DISCRIMINATOR_FLAGS
} from './ed-triage-rules';
import { priorityColour, priorityName, targetMinutes } from './result-text';
import { detectFlaggedIssues } from './flagged-issues';

/** The six scored physiological parameters (oxygen weighting excluded). */
const RED_SCORE_KEYS: (keyof Subscores)[] = [
  'respiratoryRate',
  'spo2',
  'systolicBp',
  'pulse',
  'consciousness',
  'temperature'
];

/** NEWS2 is for patients aged 16 or over. */
export function news2Applies(data: AssessmentData): boolean {
  return data.identification.ageBand !== 'paediatric';
}

/**
 * Compute the seven NEWS2 subscores. A subscore is null when the observation is
 * not recorded, and every subscore is null for a patient under 16.
 */
export function computeSubscores(data: AssessmentData): Subscores {
  const v = data.vitals;
  if (!news2Applies(data)) {
    return {
      respiratoryRate: null,
      spo2: null,
      oxygen: null,
      systolicBp: null,
      pulse: null,
      consciousness: null,
      temperature: null
    };
  }
  return {
    respiratoryRate: scoreRespiratoryRate(v.respiratoryRate),
    spo2: scoreSpo2(v.spo2),
    oxygen: scoreOxygen(v.onOxygen),
    systolicBp: scoreBloodPressure(v.systolicBp),
    pulse: scorePulse(v.pulse),
    consciousness: scoreConsciousness(v.consciousnessAcvpu),
    temperature: scoreTemperature(v.temperature)
  };
}

/** Sum the recorded NEWS2 subscores. With any null, the sum is a minimum. */
export function news2Aggregate(s: Subscores): number {
  return (
    (s.respiratoryRate || 0) +
    (s.spo2 || 0) +
    (s.oxygen || 0) +
    (s.systolicBp || 0) +
    (s.pulse || 0) +
    (s.consciousness || 0) +
    (s.temperature || 0)
  );
}

/**
 * Evaluate every MTS discriminator (boolean flags + derived findings). Returns
 * the audit trail of fired discriminators, each carrying the minimum level it
 * forces.
 */
export function deriveDiscriminators(data: AssessmentData): FiredDiscriminator[] {
  const fired: FiredDiscriminator[] = [];

  // Boolean discriminator flags.
  for (const def of DISCRIMINATOR_FLAGS) {
    if (data.discriminators[def.field] === 'yes') {
      fired.push({
        id: def.id,
        category: def.category,
        level: def.level,
        description: def.description
      });
    }
  }

  // Derived: consciousness (ACVPU). U -> Level 1; C/V/P -> Level 2.
  const acvpu = data.vitals.consciousnessAcvpu;
  if (acvpu === 'U') {
    fired.push({
      id: 'D-ACVPU-UNRESPONSIVE',
      category: 'disability',
      level: 1,
      description: 'Unresponsive on ACVPU'
    });
  } else if (acvpu === 'C' || acvpu === 'V' || acvpu === 'P') {
    fired.push({
      id: 'D-ACVPU-REDUCED',
      category: 'disability',
      level: 2,
      description: `Reduced consciousness on ACVPU (${acvpu})`
    });
  }

  // Derived: Glasgow Coma Scale. 8 or less (coma, airway at risk) -> Level 1;
  // 9-14 (altered conscious level) -> Level 2. Checked as well as ACVPU, so that
  // the worse of the two decides.
  const gcs = data.vitals.glasgowComaScale;
  if (gcs !== null && gcs <= 8) {
    fired.push({
      id: 'D-GCS-COMA',
      category: 'disability',
      level: 1,
      description: `Glasgow Coma Scale ${gcs} (8 or less) — airway at risk`
    });
  } else if (gcs !== null && gcs < 15) {
    fired.push({
      id: 'D-GCS-REDUCED',
      category: 'disability',
      level: 2,
      description: `Glasgow Coma Scale ${gcs} (9-14) — altered conscious level`
    });
  }

  // Derived: oxygen saturation < 92% -> Level 2.
  const spo2 = data.vitals.spo2;
  if (spo2 !== null && spo2 !== undefined && spo2 < 92) {
    fired.push({
      id: 'D-HYPOXIA',
      category: 'breathing',
      level: 2,
      description: `Oxygen saturation ${spo2}% (< 92%)`
    });
  }

  // Derived: pain-score bands. >= 7 -> Level 2 (severe); 4-6 -> Level 3 (moderate).
  const pain = data.pain.painScore;
  if (pain !== null && pain !== undefined) {
    if (pain >= 7) {
      fired.push({
        id: 'D-PAIN-SEVERE',
        category: 'pain',
        level: 2,
        description: `Severe pain (score ${pain}/10)`
      });
    } else if (pain >= 4) {
      fired.push({
        id: 'D-PAIN-MODERATE',
        category: 'pain',
        level: 3,
        description: `Moderate pain (score ${pain}/10)`
      });
    }
  }

  return fired;
}

/**
 * NEWS2 escalation as MTS discriminators (spec §4 step 3).
 *   aggregate >= 7 OR any parameter == 3 -> at least Level 2
 *   aggregate 5-6                        -> at least Level 3
 */
export function news2Escalation(
  aggregate: number,
  anyParameterThree: boolean
): FiredDiscriminator[] {
  const fired: FiredDiscriminator[] = [];
  if (aggregate >= 7 || anyParameterThree) {
    fired.push({
      id: 'D-NEWS2-HIGH',
      category: 'news2',
      level: 2,
      description:
        anyParameterThree && aggregate < 7
          ? 'NEWS2 single parameter scored 3 — escalate to at least Very urgent'
          : `NEWS2 aggregate ${aggregate} (>= 7) — escalate to at least Very urgent`
    });
  } else if (aggregate >= 5) {
    fired.push({
      id: 'D-NEWS2-MEDIUM',
      category: 'news2',
      level: 3,
      description: `NEWS2 aggregate ${aggregate} (5-6) — escalate to at least Urgent`
    });
  }
  return fired;
}

/** The findings the classification needs that are not yet recorded, in wizard order. */
export function missingFindings(data: AssessmentData): string[] {
  const v = data.vitals;
  const missing: string[] = [];
  if (data.identification.ageBand === '') missing.push('age band');
  if (v.respiratoryRate === null) missing.push('respiratory rate');
  if (v.spo2 === null) missing.push('oxygen saturation');
  if (v.onOxygen === '') missing.push('air or oxygen');
  if (v.systolicBp === null) missing.push('systolic blood pressure');
  if (v.pulse === null) missing.push('pulse');
  if (v.consciousnessAcvpu === '') missing.push('consciousness (ACVPU)');
  if (v.temperature === null) missing.push('temperature');
  if (data.pain.painScore === null) missing.push('pain score');
  const blank = DISCRIMINATOR_FLAGS.filter((d) => data.discriminators[d.field] === '').length;
  if (blank > 0) missing.push(`${blank} of ${DISCRIMINATOR_FLAGS.length} discriminator questions`);
  return missing;
}

/** Assign the full triage classification for the supplied assessment data. */
export function triage(data: AssessmentData): TriageResult {
  const subscores = computeSubscores(data);
  const applies = news2Applies(data);
  const news2Sum = news2Aggregate(subscores);
  const news2Complete = applies && Object.values(subscores).every((p) => p !== null);
  // 5 is the lowest aggregate that escalates, so a part-recorded sum below it
  // would read as reassuring and is withheld.
  const news2Total = applies && (news2Complete || news2Sum >= 5) ? news2Sum : null;
  const news2AnyParameterThree = RED_SCORE_KEYS.some((k) => subscores[k] === 3);

  const discriminators = deriveDiscriminators(data);
  const escalation = news2Escalation(news2Sum, news2AnyParameterThree);

  // Full audit trail, most-urgent-first.
  const firedDiscriminators = discriminators.concat(escalation).sort((a, b) => a.level - b.level);

  const missingItems = missingFindings(data);
  const fullyAssessed = missingItems.length === 0 && applies;

  // The most urgent (lowest) forced level. With nothing fired, Level 4, or
  // Level 5 for NEWS2 0 and an explicit pain score of 0 — but only when every
  // finding has been recorded and scored.
  let priorityLevel: PriorityLevel | null = null;
  if (firedDiscriminators.length > 0) {
    priorityLevel = firedDiscriminators[0].level;
  } else if (fullyAssessed) {
    priorityLevel = news2Sum === 0 && data.pain.painScore === 0 ? 5 : 4;
  }
  const provisional = priorityLevel !== null && priorityLevel > 1 && !fullyAssessed;

  const flaggedIssues = detectFlaggedIssues(data, {
    firedDiscriminators,
    news2Applies: applies,
    news2Total,
    news2AnyParameterThree,
    priorityLevel,
    missingItems
  });

  return {
    subscores,
    news2Applies: applies,
    news2Total,
    news2Complete,
    news2AnyParameterThree,
    firedDiscriminators,
    priorityLevel,
    priorityColour: priorityLevel === null ? '' : priorityColour(priorityLevel),
    priorityName: priorityLevel === null ? '' : priorityName(priorityLevel),
    targetMinutes: priorityLevel === null ? null : targetMinutes(priorityLevel),
    provisional,
    missingItems,
    complete: missingItems.length === 0,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
