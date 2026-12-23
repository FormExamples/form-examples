import { missingTriageItems } from './completeness.js';
import { hasTypicalAngina, isAdvancedNyha } from './safety-rules.js';

const TIERS = ['', 'routine', 'urgent', 'emergency'];

export const TARGET_TIMEFRAMES = {
  '': '',
  routine: 'Within 6 weeks',
  urgent: 'Within 2 weeks',
  emergency: 'Same day / immediate'
};

const TRIAGE_RULES = [
  {
    ruleId: 'R-TRIAGE-SUSPECTED-ACS',
    tier: 'emergency',
    category: 'suspected-acs',
    fires: (d) => d.redFlags.suspectedAcs || d.redFlags.troponinStatus === 'elevated',
    description:
      'Suspected acute coronary syndrome — emergency pathway, do not wait for routine clinic.'
  },
  {
    ruleId: 'R-TRIAGE-EXERTIONAL-SYNCOPE',
    tier: 'urgent',
    category: 'red-flag',
    fires: (d) => d.redFlags.exertionalSyncope,
    description: 'Exertional syncope — urgent cardiology review.'
  },
  {
    ruleId: 'R-TRIAGE-NEW-ONSET-HEART-FAILURE',
    tier: 'urgent',
    category: 'red-flag',
    fires: (d) => d.redFlags.newOnsetHeartFailure || d.redFlags.bnpStatus === 'elevated',
    description:
      'New-onset heart failure or elevated BNP — urgent heart-failure assessment per NICE NG106.'
  },
  {
    ruleId: 'R-TRIAGE-TYPICAL-ANGINA',
    tier: 'urgent',
    category: 'red-flag',
    fires: hasTypicalAngina,
    description: 'Typical-angina chest pain — expedited rapid-access chest-pain assessment.'
  },
  {
    ruleId: 'R-TRIAGE-NYHA-ADVANCED',
    tier: 'urgent',
    category: 'acuity-signal',
    fires: isAdvancedNyha,
    description: 'Advanced (NYHA III/IV) breathlessness — urgent review.'
  },
  {
    ruleId: 'R-TRIAGE-SYNCOPE',
    tier: 'urgent',
    category: 'acuity-signal',
    fires: (d) => d.symptoms.symptomSyncope && !d.redFlags.exertionalSyncope,
    description: 'Syncope — urgent review until a cardiac cause is excluded.'
  },
  {
    ruleId: 'R-TRIAGE-EMERGENCY-SETTING',
    tier: 'urgent',
    category: 'emergency-setting',
    fires: (d) => d.request.setting === 'emergency',
    description: 'Referred from an emergency setting — at least urgent.'
  }
];

/**
 * Axis D: the requested urgency, raised by any rule that fires and never lowered.
 * "Routine" needs the urgency and every screening question answered.
 */
export function gradeTriage(d) {
  const requested = d.triage.urgency;
  const firedRules = [];
  let tier = requested;
  for (const rule of TRIAGE_RULES) {
    if (!rule.fires(d)) continue;
    if (TIERS.indexOf(rule.tier) > TIERS.indexOf(tier)) tier = rule.tier;
    firedRules.push({
      ruleId: rule.ruleId,
      axis: 'triage',
      category: rule.category,
      description: rule.description
    });
  }
  if (tier === 'routine' && missingTriageItems(d).length > 0) tier = '';
  if (requested !== '' && tier === requested) {
    firedRules.push({
      ruleId: 'R-TRIAGE-REQUESTED',
      axis: 'triage',
      category: 'requested',
      description: `The referrer requested ${requested} review; the tier is not set below it.`
    });
  }
  return { tier, targetTimeframe: TARGET_TIMEFRAMES[tier], firedRules };
}
