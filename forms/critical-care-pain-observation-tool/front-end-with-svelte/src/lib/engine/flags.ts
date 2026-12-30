import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const cpot = d.cpot || ({} as Partial<AssessmentData['cpot']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-CPOT-PAIN-001',
      category: 'significant-icu-pain',
      priority: 'high',
      description:
        'CPOT >= 3 indicates clinically significant pain in a critically ill non-verbal patient.',
      suggestedAction: 'Treat pain first (analgosedation) and reassess CPOT after intervention.'
    });
  }
  if (cpot.ventilatorOrVocalization === '2') {
    flags.push({
      id: 'F-CPOT-VENT-001',
      category: 'ventilator-dyssynchrony',
      priority: 'high',
      description:
        'Patient fighting ventilator or severe vocal distress \u2014 evaluate airway patency, tube position, hypoxia, and pain.',
      suggestedAction:
        'Check ventilator circuit, oxygenation, and suction/tube position immediately.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
