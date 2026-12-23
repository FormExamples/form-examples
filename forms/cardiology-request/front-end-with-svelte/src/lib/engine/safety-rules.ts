import type { CardiologyRequest, FiredRule, SafetyBand } from './types.js';
import { missingSafetyItems } from './completeness.js';

interface SafetyRule {
  ruleId: string;
  band: 'caution' | 'red-flag';
  category: string;
  fires: (d: CardiologyRequest) => boolean;
  description: string;
}

/** Whether the referral describes typical-angina chest pain. */
export function hasTypicalAngina(d: CardiologyRequest): boolean {
  return d.symptoms.symptomChestPain && d.symptoms.chestPainCharacter === 'typical-angina';
}

/** NYHA class III or IV, whether or not the breathlessness box is ticked. */
export function isAdvancedNyha(d: CardiologyRequest): boolean {
  return d.symptoms.nyhaClass === 'iii' || d.symptoms.nyhaClass === 'iv';
}

const SAFETY_RULES: SafetyRule[] = [
  {
    ruleId: 'R-SAFETY-SUSPECTED-ACS',
    band: 'red-flag',
    category: 'suspected-acs',
    fires: (d) => d.redFlags.suspectedAcs,
    description:
      'Suspected acute coronary syndrome — divert to the emergency ACS pathway, not a routine cardiology referral.'
  },
  {
    ruleId: 'R-SAFETY-EXERTIONAL-SYNCOPE',
    band: 'red-flag',
    category: 'exertional-syncope',
    fires: (d) => d.redFlags.exertionalSyncope,
    description:
      'Exertional syncope — possible structural or arrhythmic cause requiring urgent assessment.'
  },
  {
    ruleId: 'R-SAFETY-NEW-ONSET-HEART-FAILURE',
    band: 'red-flag',
    category: 'new-onset-heart-failure',
    fires: (d) => d.redFlags.newOnsetHeartFailure,
    description: 'New-onset heart failure — warrants urgent assessment per NICE NG106.'
  },
  {
    ruleId: 'R-SAFETY-ELEVATED-TROPONIN',
    band: 'red-flag',
    category: 'elevated-troponin',
    fires: (d) => d.redFlags.troponinStatus === 'elevated',
    description: 'Elevated troponin — treat as possible acute coronary syndrome until excluded.'
  },
  {
    ruleId: 'R-SAFETY-TYPICAL-ANGINA',
    band: 'red-flag',
    category: 'red-flag-chest-pain',
    fires: hasTypicalAngina,
    description: 'Typical-angina chest pain — vet for urgent rather than routine review.'
  },
  {
    ruleId: 'R-SAFETY-NYHA-ADVANCED',
    band: 'caution',
    category: 'acuity-signal',
    fires: isAdvancedNyha,
    description: 'Advanced (NYHA III/IV) breathlessness — proceed with urgency and caution.'
  },
  {
    ruleId: 'R-SAFETY-ELEVATED-BNP',
    band: 'caution',
    category: 'acuity-signal',
    fires: (d) => d.redFlags.bnpStatus === 'elevated',
    description:
      'Elevated BNP / NT-proBNP — supports heart failure; expedite the heart-failure pathway.'
  },
  {
    ruleId: 'R-SAFETY-SYNCOPE',
    band: 'caution',
    category: 'acuity-signal',
    fires: (d) => d.symptoms.symptomSyncope && !d.redFlags.exertionalSyncope,
    description: 'Syncope — needs specialist cardiovascular assessment per NICE CG109.'
  }
];

/** Axis B: the worst band that fires. "OK" needs every screening question answered. */
export function gradeSafety(d: CardiologyRequest): { band: SafetyBand; firedRules: FiredRule[] } {
  const fired = SAFETY_RULES.filter((rule) => rule.fires(d));
  if (fired.length === 0) {
    if (missingSafetyItems(d).length > 0) return { band: '', firedRules: [] };
    return {
      band: 'ok',
      firedRules: [
        {
          ruleId: 'R-SAFETY-OK',
          axis: 'safety',
          category: 'no-red-flag',
          description: 'No acute red flag detected from the safety screen.'
        }
      ]
    };
  }
  return {
    band: fired.some((rule) => rule.band === 'red-flag') ? 'red-flag' : 'caution',
    firedRules: fired.map(({ ruleId, category, description }) => ({
      ruleId,
      axis: 'safety',
      category,
      description
    }))
  };
}
