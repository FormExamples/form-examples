import type { MedifAssessment, SafetyFlag } from './types.js';
import { listItems, unansweredItems } from './completeness.js';
import { FITNESS_RULES, ruleContext } from './fitness-rules.js';

/**
 * Safety flags for the medical desk. Every rule that fires raises the flag of the
 * same name (F-… for R-…), so a hazard is still visible when a worse one sets the
 * band. The flags after those have no band.
 */
export function detectSafetyFlags(d: MedifAssessment): SafetyFlag[] {
  const context = ruleContext(d);
  const flags: SafetyFlag[] = FITNESS_RULES.filter((r) => r.fires(d, context)).map((r) => ({
    id: r.id.replace(/^R-/, 'F-'),
    category: r.flagCategory,
    priority: r.priority,
    message: r.describe(d, context),
    suggestedAction: r.action
  }));

  if (d.asthmaSeverity === 'mild-controlled') {
    flags.push({
      id: 'F-RESP-ASTHMA-MILD',
      category: 'other',
      priority: 'low',
      message: 'Mild controlled asthma',
      suggestedAction: 'Carry the reliever inhaler in the cabin.'
    });
  }
  if (d.wheelchairType !== '' && d.wheelchairType !== 'none') {
    flags.push({
      id: 'F-MOBILITY-WHEELCHAIR',
      category: 'mobility',
      priority: 'low',
      message: `Wheelchair assistance (${d.wheelchairType})`,
      suggestedAction: 'Book the assistance code with the airline.'
    });
  }

  const missing = unansweredItems(d);
  if (missing.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE',
      category: 'other',
      priority: 'medium',
      message: `${missing.length} ${missing.length === 1 ? 'question' : 'questions'} that can change the band not answered: ${listItems(missing)}`,
      suggestedAction: 'Complete the form before relying on the fitness band.'
    });
  }

  const order = { high: 0, medium: 1, low: 2 };
  return flags.sort((a, b) => order[a.priority] - order[b.priority]);
}
