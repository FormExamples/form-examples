import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const airway = d.airway || ({} as Partial<AssessmentData['airway']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(airway.lookExternally ?? '');
    if (!val)
      missingItems.push(
        'L \u2014 Look externally (facial trauma, large incisors, beard, large tongue, micrognathia)'
      );
    else if (val === 'one-feature') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-LOOK',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'look',
        description: 'One adverse external airway feature (+1).'
      });
    } else if (val === 'multiple-or-trauma') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LEM-LOOK',
        instrument: 'lemon-airway',
        points: 2,
        band: '',
        category: 'look',
        description: 'Two adverse external airway features (+2).'
      });
    } else if (val === 'three-features') {
      rawScore += 3;
      firedRules.push({
        id: 'R-LEM-LOOK',
        instrument: 'lemon-airway',
        points: 3,
        band: '',
        category: 'look',
        description: '3 adverse external airway features (+3).'
      });
    } else if (val === 'four-features') {
      rawScore += 4;
      firedRules.push({
        id: 'R-LEM-LOOK',
        instrument: 'lemon-airway',
        points: 4,
        band: '',
        category: 'look',
        description: '4 adverse external airway features (+4).'
      });
    }
  }
  {
    const val = String(airway.evaluate332 ?? '');
    if (!val)
      missingItems.push(
        'E \u2014 Evaluate 3-3-2 rule (incisor <3F, hyoid-mental <3F, thyroid-mouth <2F)'
      );
    else if (val === 'one-abnormal') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-332',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'evaluate',
        description: 'One abnormal 3-3-2 distance (+1).'
      });
    } else if (val === 'two-abnormal') {
      rawScore += 2;
      firedRules.push({
        id: 'R-LEM-332',
        instrument: 'lemon-airway',
        points: 2,
        band: '',
        category: 'evaluate',
        description: 'Two abnormal 3-3-2 distances (+2).'
      });
    } else if (val === 'all-three-abnormal') {
      rawScore += 3;
      firedRules.push({
        id: 'R-LEM-332',
        instrument: 'lemon-airway',
        points: 3,
        band: '',
        category: 'evaluate',
        description: 'All three 3-3-2 anatomical distances abnormal (+3).'
      });
    }
  }
  {
    const val = String(airway.mallampatiClass ?? '');
    if (!val) missingItems.push('M \u2014 Modified Mallampati class (oropharyngeal visibility)');
    else if (val === 'class-3') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-MALL',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'mallampati',
        description: 'Mallampati Class III \u2014 soft palate & base of uvula only (+1).'
      });
    } else if (val === 'class-4') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-MALL',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'mallampati',
        description: 'Mallampati Class IV \u2014 hard palate only (+1).'
      });
    }
  }
  {
    const val = String(airway.obstructionObesity ?? '');
    if (!val)
      missingItems.push(
        'O \u2014 Obstruction or Obesity (epiglottitis, abscess, stridor, haematoma, or BMI >40)'
      );
    else if (val === 'obesity-only') {
      rawScore += 0;
      firedRules.push({
        id: 'R-LEM-OBST',
        instrument: 'lemon-airway',
        points: 0,
        band: '',
        category: 'obstruction',
        description: 'Severe obesity (BMI >40): not a scored LEMON item (0).'
      });
    } else if (val === 'airway-obstruction') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-OBST',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'obstruction',
        description: 'Upper airway obstruction/stridor/haematoma (+1).'
      });
    }
  }
  {
    const val = String(airway.neckMobility ?? '');
    if (!val)
      missingItems.push(
        'N \u2014 Neck mobility (cervical immobilization, arthritis, or limited extension)'
      );
    else if (val === 'restricted') {
      rawScore += 1;
      firedRules.push({
        id: 'R-LEM-NECK',
        instrument: 'lemon-airway',
        points: 1,
        band: '',
        category: 'neck',
        description: 'Restricted cervical spine / neck mobility (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
