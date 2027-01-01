import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    ttrPct: number | null;
    ttrExact: number | null;
    impossible: boolean;
    inrOutside: boolean;
    latestInr: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.latestInr !== null && ev.latestInr >= 5.0) {
    flags.push({
      id: 'F-WARF-INR-001',
      category: 'supratherapeutic-inr-reversal',
      priority: 'high',
      description: `Supratherapeutic INR (${ev.latestInr} >= 5.0) — high haemorrhage risk (assess immediately for bleeding; BSH/NICE oral phytomenadione/vitamin K protocol if >= 8.0 or bleeding).`,
      suggestedAction:
        'Withhold warfarin immediately, check for active bleeding (PCC + IV vitamin K if major bleed), and repeat INR in 24 hours.'
    });
  }
  if (ev.impossible) {
    flags.push({
      id: 'F-WARF-INPUT-001',
      category: 'other',
      priority: 'medium',
      description: 'More INR results in range than tests taken: no time-in-range figure is given.',
      suggestedAction: 'Correct the number of tests and the number in range.'
    });
  }
  if (ev.inrOutside && ev.latestInr !== null && ev.latestInr < 5.0) {
    flags.push({
      id: 'F-WARF-LATEST-001',
      category: 'other',
      priority: ev.latestInr < 1.5 ? 'high' : 'medium',
      description: `Latest INR ${ev.latestInr} is ${ev.latestInr < 2 ? 'below' : 'above'} the usual target ranges${ev.latestInr < 1.5 ? ': markedly subtherapeutic, with a high risk of thrombosis' : ''}.`,
      suggestedAction:
        'Check the target range, adherence and interacting drugs, adjust the dose by protocol and recheck the INR.'
    });
  }
  if (ev.ttrPct !== null && ev.ttrExact! < 65) {
    flags.push({
      id: 'F-WARF-DOAC-001',
      category: 'poor-ttr-doac-review',
      priority: 'medium',
      description: `Poor anticoagulation control (TTR ${ev.ttrPct}% < 65%; NICE NG196 threshold) — increases stroke and major-bleeding risk.`,
      suggestedAction:
        'Review adherence, drug/diet interactions, and consider switching from warfarin to a DOAC (unless mechanical valve / moderate-severe mitral stenosis / APS).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing warfarin TTR input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide total INR tests, tests in range, and latest INR.'
    });
  }
  return flags;
}
