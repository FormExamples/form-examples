import type { AssessmentData, FiredRule } from './types.js';

// UK Care Act 2014 s.42 Adult Safeguarding referral rules.
export function evaluateSafeguarding(data: Partial<AssessmentData>) {
  const d = data || {};
  const s42 = d.s42 || ({} as Partial<AssessmentData['s42']>);
  const risk = d.risk || ({} as Partial<AssessmentData['risk']>);
  const msp = d.msp || ({} as Partial<AssessmentData['msp']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const criteria: [keyof AssessmentData['s42'], string][] = [
    ['hasCareNeeds', 'care and support needs'],
    ['experiencingAbuseOrNeglect', 'experiencing or at risk of abuse or neglect'],
    ['unableToProtectSelf', 'unable to protect self because of care needs']
  ];
  let criteriaMet = 0;
  for (const [k, lbl] of criteria) {
    if (!s42[k]) missingItems.push(lbl);
    else if (s42[k] === 'yes') {
      criteriaMet += 1;
      firedRules.push({
        id: `R-S42-${k.toUpperCase()}`,
        instrument: 'care-act-s42',
        points: 1,
        band: 'section-42-referral',
        category: 'statutory-criterion',
        description: `Care Act 2014 s.42 criterion met: ${lbl}.`
      });
    }
  }
  if (!risk.immediateDanger) missingItems.push('immediate danger check');
  else if (risk.immediateDanger === 'yes') {
    firedRules.push({
      id: 'R-SG-IMMEDIATE-01',
      instrument: 'risk-escalation',
      points: 3,
      band: 'immediate-emergency',
      category: 'immediate-danger',
      description:
        'Adult is in immediate physical danger or requires urgent police/emergency protection.'
    });
  }
  const riskFactors: [keyof AssessmentData['risk'], string, string, string][] = [
    [
      'suspectedCrime',
      'R-SG-CRIME-01',
      'suspected criminal offence check',
      'A criminal offence is suspected.'
    ],
    [
      'othersAtRisk',
      'R-SG-OTHERS-01',
      'others at risk check',
      'Other adults or children are at risk of harm.'
    ],
    [
      'coercionOrDuress',
      'R-SG-COERCION-01',
      'coercion or duress check',
      'Coercion, undue influence or duress is suspected.'
    ]
  ];
  let riskFactorCount = 0;
  for (const [k, id, lbl, description] of riskFactors) {
    if (!risk[k]) missingItems.push(lbl);
    else if (risk[k] === 'yes') {
      riskFactorCount += 1;
      firedRules.push({
        id,
        instrument: 'risk-escalation',
        points: 0,
        band: 'early-help-and-support',
        category: 'risk-factor',
        description
      });
    }
  }
  if (!msp.adultConsentGiven) missingItems.push('adult consent / Making Safeguarding Personal');
  return {
    criteriaMet,
    riskFactorCount,
    immediateDanger: risk.immediateDanger,
    suspectedCrime: risk.suspectedCrime,
    othersAtRisk: risk.othersAtRisk,
    coercionOrDuress: risk.coercionOrDuress,
    adultConsentGiven: msp.adultConsentGiven,
    abuseType: s42.abuseType,
    firedRules,
    missingItems
  };
}
