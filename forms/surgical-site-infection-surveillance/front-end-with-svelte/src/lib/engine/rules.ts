import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const ssi = d.ssi || ({} as Partial<AssessmentData['ssi']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(ssi.purulentDrainage ?? '');
    if (!val) missingItems.push('Purulent drainage from incision or deep drain');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-SSI-PUR',
        instrument: 'cdc-nhsn-ssi',
        points: 3,
        band: '',
        category: 'ssi-criteria',
        description: 'Purulent drainage from surgical site (+3).'
      });
    }
  }
  {
    const val = String(ssi.positiveMicrobiology ?? '');
    if (!val) missingItems.push('Organism isolated from aseptically obtained fluid/tissue culture');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-SSI-MIC',
        instrument: 'cdc-nhsn-ssi',
        points: 2,
        band: '',
        category: 'ssi-criteria',
        description: 'Positive aseptic surgical-site microbiology (+2).'
      });
    }
  }
  {
    const val = String(ssi.deepOrOrganInvolvement ?? '');
    if (!val)
      missingItems.push(
        'Deep fascial/muscle dehiscence, abscess, or organ/space infection on imaging/re-operation'
      );
    else if (val === 'superficial-only') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SSI-DEEP',
        instrument: 'cdc-nhsn-ssi',
        points: 1,
        band: '',
        category: 'depth',
        description: 'Superficial skin/subcutaneous erythema, warmth, or swelling (+1).'
      });
    } else if (val === 'deep-incisional') {
      rawScore += 3;
      firedRules.push({
        id: 'R-SSI-DEEP',
        instrument: 'cdc-nhsn-ssi',
        points: 3,
        band: '',
        category: 'depth',
        description: 'Deep incisional fascial/muscle involvement (+3).'
      });
    } else if (val === 'organ-space') {
      rawScore += 4;
      firedRules.push({
        id: 'R-SSI-DEEP',
        instrument: 'cdc-nhsn-ssi',
        points: 4,
        band: '',
        category: 'depth',
        description: 'Organ/space infection or abscess (+4).'
      });
    }
  }
  {
    const val = String(ssi.prostheticImplantPresent ?? '');
    if (!val)
      missingItems.push('Prosthetic implant in situ (extends surveillance window to 90 days)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SSI-IMP',
        instrument: 'cdc-nhsn-ssi',
        points: 1,
        band: '',
        category: 'surveillance',
        description:
          'Prosthetic implant present \u2014 90-day surveillance & urgent surgical review (+1).'
      });
    }
  }
  const totalScore = rawScore;
  const depth = String(ssi.deepOrOrganInvolvement ?? '');
  const hasCriterion = ssi.purulentDrainage === 'yes' || ssi.positiveMicrobiology === 'yes';
  return { rawScore, totalScore, depth, hasCriterion, firedRules, missingItems };
}
