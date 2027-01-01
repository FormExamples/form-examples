import type { AssessmentData, FiredRule } from './types.js';

// US ADA Title I (42 U.S.C. 12112 / 29 CFR 1630) interactive process rules.
export function evaluateAda(data: Partial<AssessmentData>) {
  const d = data || {};
  const req = d.request || ({} as Partial<AssessmentData['request']>);
  const rev = d.review || ({} as Partial<AssessmentData['review']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  if (!String(req.functionalLimitation || '').trim())
    missingItems.push('work-related functional limitation');
  if (!String(req.requestedAccommodation || '').trim())
    missingItems.push('requested reasonable accommodation');
  if (!req.affectsEssentialFunctions) missingItems.push('essential-functions nexus');
  if (!rev.interactiveDialogueHeld) missingItems.push('interactive process dialogue');
  if (!rev.undueHardshipClaimed) missingItems.push('undue hardship assessment');

  let readiness = 0;
  if (String(req.functionalLimitation || '').trim()) readiness += 1;
  if (String(req.requestedAccommodation || '').trim()) readiness += 1;
  if (rev.interactiveDialogueHeld === 'yes') {
    readiness += 1;
    firedRules.push({
      id: 'R-ADA-DIALOGUE-01',
      instrument: 'ada-title-1',
      points: 1,
      band: 'ready-to-implement',
      category: 'interactive-process',
      description: 'Good-faith ADA interactive process dialogue documented (29 CFR 1630.2(o)(3)).'
    });
  }
  if (rev.undueHardshipClaimed === 'yes') {
    firedRules.push({
      id: 'R-ADA-HARDSHIP-01',
      instrument: 'ada-title-1',
      points: 2,
      band: 'legal-alternative-review',
      category: 'undue-hardship',
      description:
        'Employer asserts undue hardship — legal review and alternative effective accommodations required.'
    });
  }
  return {
    readiness,
    affectsEssentialFunctions: req.affectsEssentialFunctions,
    interactiveDialogueHeld: rev.interactiveDialogueHeld,
    undueHardshipClaimed: rev.undueHardshipClaimed,
    confidentialFileSeparated: rev.confidentialFileSeparated,
    firedRules,
    missingItems
  };
}
