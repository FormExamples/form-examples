import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateMeows } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  evalRes: ReturnType<typeof evaluateMeows>
): FlaggedIssue[] {
  const d = data || {};
  const obs = d.obs || ({} as Partial<AssessmentData['obs']>);
  const flags: FlaggedIssue[] = [];

  if (evalRes.redCount >= 2) {
    flags.push({
      id: 'F-MEOWS-EMERGENCY-001',
      category: 'maternal-emergency',
      priority: 'high',
      description: `Critical maternal deterioration: ${evalRes.redCount} RED triggers recorded.`,
      suggestedAction:
        'Activate emergency obstetric / 2222 team immediately, administer high-flow oxygen if hypoxic, and obtain senior obstetric + anaesthetic review.'
    });
  } else if (evalRes.redCount === 1 || evalRes.yellowCount >= 2) {
    flags.push({
      id: 'F-MEOWS-URGENT-001',
      category: 'urgent-obstetric-review',
      priority: 'high',
      description: `MEOWS escalation threshold met (${evalRes.redCount} RED, ${evalRes.yellowCount} YELLOW triggers).`,
      suggestedAction:
        'Request urgent medical/obstetric review within 30 minutes and increase observation frequency to every 15-30 minutes.'
    });
  } else if (evalRes.yellowCount === 1) {
    flags.push({
      id: 'F-MEOWS-YELLOW-001',
      category: 'single-yellow-trigger',
      priority: 'medium',
      description: 'Single YELLOW MEOWS trigger recorded.',
      suggestedAction:
        'Repeat full maternal observations within 30 minutes and inform midwife-in-charge.'
    });
  }

  if (
    (obs.systolicBp !== null && obs.systolicBp !== undefined && obs.systolicBp >= 160) ||
    (obs.diastolicBp !== null && obs.diastolicBp !== undefined && obs.diastolicBp >= 110)
  ) {
    flags.push({
      id: 'F-MEOWS-SEVERE-HTN-001',
      category: 'severe-hypertension',
      priority: 'high',
      description: 'Severe maternal hypertension (>=160/110 mmHg) — risk of eclampsia or stroke.',
      suggestedAction:
        'Follow local severe pre-eclampsia protocol: urgent antihypertensive therapy and magnesium sulfate assessment.'
    });
  }

  if (obs.temperatureC !== null && obs.temperatureC !== undefined && obs.temperatureC >= 38.0) {
    flags.push({
      id: 'F-MEOWS-SEPSIS-001',
      category: 'suspected-maternal-sepsis',
      priority: 'high',
      description: 'Maternal pyrexia (>=38.0 C) — screen immediately for maternal sepsis.',
      suggestedAction:
        'Screen for sepsis and initiate Sepsis Six bundle within 1 hour if suspected.'
    });
  }

  if (evalRes.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing core MEOWS observation(s): ${evalRes.missingItems.join(', ')}.`,
      suggestedAction: 'Record all core physiological observations to confirm maternal stability.'
    });
  }

  return flags;
}
