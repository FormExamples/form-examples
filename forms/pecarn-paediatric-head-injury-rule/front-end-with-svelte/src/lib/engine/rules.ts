import type { AssessmentData, FiredRule } from './types.js';

// PECARN Paediatric Head Injury Rule (Kuppermann et al., Lancet 2009)
// Age-stratified (<2 years vs >=2 years) branching decision tree.
export function evaluatePecarn(data: Partial<AssessmentData>) {
  const d = data || {};
  const idf = d.identification || ({} as Partial<AssessmentData['identification']>);
  const hi = d.highRisk || ({} as Partial<AssessmentData['highRisk']>);
  const mod = d.intermediate || ({} as Partial<AssessmentData['intermediate']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const ageGroup = String(idf.ageGroup || '');
  if (!ageGroup) missingItems.push('paediatric age group (<2 vs >=2 years)');

  let highCount = 0;
  let intCount = 0;

  // High-risk criteria shared & age-specific
  if (!hi.gcsUnder15OrAms) missingItems.push('GCS < 15 or altered mental status');
  else if (hi.gcsUnder15OrAms === 'yes') {
    highCount += 1;
    firedRules.push({
      id: 'R-PECARN-HIGH-AMS',
      instrument: 'pecarn-high-risk',
      points: 3,
      band: 'high-risk-ct-recommended',
      category: 'high-risk',
      description: 'GCS < 15 or other signs of altered mental status (~4.3-4.4% ciTBI risk).'
    });
  }

  if (ageGroup === 'under-2') {
    if (!hi.palpableSkullFracture) missingItems.push('palpable skull fracture (<2y)');
    else if (hi.palpableSkullFracture === 'yes') {
      highCount += 1;
      firedRules.push({
        id: 'R-PECARN-U2-SKULL',
        instrument: 'pecarn-high-risk',
        points: 3,
        band: 'high-risk-ct-recommended',
        category: 'high-risk',
        description: 'Palpable skull fracture in child < 2 years.'
      });
    }
    const u2Int: [keyof AssessmentData['intermediate'], string, string][] = [
      [
        'nonFrontalHaematoma',
        'R-PECARN-U2-HAEM',
        'Occipital, parietal, or temporal scalp haematoma (<2y)'
      ],
      ['locFiveSecOrMore', 'R-PECARN-U2-LOC', 'Loss of consciousness >= 5 seconds (<2y)'],
      ['severeMechanism', 'R-PECARN-U2-MECH', 'Severe mechanism of injury (<2y)'],
      ['notActingNormallyPerParent', 'R-PECARN-U2-BEHAV', 'Not acting normally per parent (<2y)']
    ];
    for (const [k, rid, desc] of u2Int) {
      if (!mod[k]) missingItems.push(desc);
      else if (mod[k] === 'yes') {
        intCount += 1;
        firedRules.push({
          id: rid,
          instrument: 'pecarn-intermediate',
          points: 1,
          band: 'intermediate-obs-or-ct',
          category: 'intermediate-risk',
          description: desc
        });
      }
    }
  } else if (ageGroup === '2-and-older') {
    if (!hi.basilarSkullFractureSign) missingItems.push('signs of basilar skull fracture (>=2y)');
    else if (hi.basilarSkullFractureSign === 'yes') {
      highCount += 1;
      firedRules.push({
        id: 'R-PECARN-G2-BASAL',
        instrument: 'pecarn-high-risk',
        points: 3,
        band: 'high-risk-ct-recommended',
        category: 'high-risk',
        description: 'Signs of basilar skull fracture in child >= 2 years.'
      });
    }
    const g2Int: [keyof AssessmentData['intermediate'], string, string][] = [
      ['anyLoc', 'R-PECARN-G2-LOC', 'History of any loss of consciousness (>=2y)'],
      ['historyOfVomiting', 'R-PECARN-G2-VOMIT', 'History of vomiting (>=2y)'],
      ['severeMechanism', 'R-PECARN-G2-MECH', 'Severe mechanism of injury (>=2y)'],
      ['severeHeadache', 'R-PECARN-G2-HEADACHE', 'Severe headache (>=2y)']
    ];
    for (const [k, rid, desc] of g2Int) {
      if (!mod[k]) missingItems.push(desc);
      else if (mod[k] === 'yes') {
        intCount += 1;
        firedRules.push({
          id: rid,
          instrument: 'pecarn-intermediate',
          points: 1,
          band: 'intermediate-obs-or-ct',
          category: 'intermediate-risk',
          description: desc
        });
      }
    }
  }

  // A skull-fracture sign recorded for the branch that was not used (or with no
  // age group) is never ignored: the age group or the finding may be wrong.
  const otherAgeSigns: string[] = [];
  if (ageGroup !== 'under-2' && hi.palpableSkullFracture === 'yes') {
    otherAgeSigns.push('palpable skull fracture (under-2 rule)');
  }
  if (ageGroup !== '2-and-older' && hi.basilarSkullFractureSign === 'yes') {
    otherAgeSigns.push('signs of basilar skull fracture (2-and-older rule)');
  }

  return {
    ageGroup,
    highCount,
    intCount,
    score: highCount * 3 + intCount,
    firedRules,
    missingItems,
    otherAgeSigns
  };
}
