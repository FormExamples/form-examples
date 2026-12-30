import type { AssessmentData, FiredRule } from './types.js';

// SBAR Clinical Handover & Escalation completeness/urgency rules (NHS / IHI).
export function evaluateSbar(data: Partial<AssessmentData>) {
  const d = data || {};
  const sb = d.sbar || ({} as Partial<AssessmentData['sbar']>);
  const esc = d.escalation || ({} as Partial<AssessmentData['escalation']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const textFields: [keyof AssessmentData['sbar'], string, string][] = [
    ['situation', 'R-SBAR-S', 'Situation'],
    ['background', 'R-SBAR-B', 'Background'],
    ['assessment', 'R-SBAR-A', 'Assessment'],
    ['recommendation', 'R-SBAR-R', 'Recommendation']
  ];
  let filledSections = 0;
  for (const [k, rid, lbl] of textFields) {
    if (!String(sb[k] || '').trim()) missingItems.push(lbl);
    else {
      filledSections += 1;
      firedRules.push({
        id: rid,
        instrument: 'sbar-completeness',
        points: 1,
        band: '',
        category: 'handover-section',
        description: `SBAR ${lbl} section completed.`
      });
    }
  }
  if (!esc.urgencyLevel) missingItems.push('escalation urgency level');
  else if (esc.urgencyLevel === 'immediate-emergency') {
    firedRules.push({
      id: 'R-SBAR-URG-IMM',
      instrument: 'escalation',
      points: 3,
      band: 'immediate-escalation',
      category: 'urgency',
      description: 'Immediate emergency bedside review requested.'
    });
  } else if (esc.urgencyLevel === 'urgent-within-30m') {
    firedRules.push({
      id: 'R-SBAR-URG-30M',
      instrument: 'escalation',
      points: 2,
      band: 'urgent-handover',
      category: 'urgency',
      description: 'Urgent clinical review within 30 minutes requested.'
    });
  }
  if (!esc.readBackConfirmed) missingItems.push('closed-loop read-back confirmation');

  return {
    filledSections,
    urgencyLevel: esc.urgencyLevel,
    readBackConfirmed: esc.readBackConfirmed,
    criticalResultsPending: esc.criticalResultsPending,
    firedRules,
    missingItems
  };
}
