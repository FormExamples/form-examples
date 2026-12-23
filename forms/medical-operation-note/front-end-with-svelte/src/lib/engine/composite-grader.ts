import type { CompositeRisk, FiredRule, GradingResult, OperationNote } from './types.js';
import { applyAnaestheticEventRules } from './anaesthetic-event-rules.js';
import { applyBloodLossRules } from './blood-loss-rules.js';
import { applyClavienDindoRules } from './clavien-dindo-rules.js';
import { unansweredItems } from './completeness.js';
import { applyContextRules } from './context-rules.js';
import { applyCountRules, countsAgreed } from './count-rules.js';
import { detectAdditionalFlags } from './flagged-issues.js';
import { applyNeverEventRules } from './never-event-rules.js';
import { classifyBloodLoss, maxRisk } from './utils.js';

/**
 * Composite operative risk: the worst band of any rule that fires. "Routine" is only
 * given once every scored question is answered; a worse band is shown at once. A
 * surgeon's override replaces the shown band and the computed one is kept.
 */
export function calculateOperationGrade(data: OperationNote): GradingResult {
  const firedRules: FiredRule[] = [
    ...applyClavienDindoRules(data),
    ...applyBloodLossRules(data),
    ...applyCountRules(data),
    ...applyNeverEventRules(data),
    ...applyAnaestheticEventRules(data),
    ...applyContextRules(data)
  ];
  const worst = firedRules.reduce<CompositeRisk>((acc, r) => maxRisk(acc, r.band), 'routine');
  const missingItems = unansweredItems(data);
  const incomplete = missingItems.length > 0;
  const computedCompositeRisk = worst === 'routine' && incomplete ? '' : worst;
  const surgeonOverride = data.summary.surgeonOverrideGrade || null;

  return {
    compositeRisk: surgeonOverride ?? computedCompositeRisk,
    computedCompositeRisk,
    // "Critical" cannot get worse, so it is never provisional.
    provisional: incomplete && worst !== 'routine' && worst !== 'critical',
    missingItems,
    surgeonOverride,
    surgeonOverrideReason: data.summary.surgeonOverrideReason,
    clavienDindoGrade: data.safety.clavienDindoGrade,
    asaPhysicalStatus: data.summary.asaPhysicalStatus,
    bloodLossBand: classifyBloodLoss(data.safety.estimatedBloodLossMl),
    estimatedBloodLossMl: data.safety.estimatedBloodLossMl,
    countsAgreed: countsAgreed(data),
    firedRules,
    additionalFlags: detectAdditionalFlags(data)
  };
}
