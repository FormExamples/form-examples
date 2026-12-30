import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const adl = d.adl || ({} as Partial<AssessmentData['adl']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(adl.feeding ?? '');
    if (!val) missingItems.push('Feeding');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-FEEDING',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Feeding: 5 \u2014 Needs help cutting/spreading (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-FEEDING',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Feeding: 10 \u2014 Independent (+10).'
      });
    }
  }
  {
    const val = String(adl.bathing ?? '');
    if (!val) missingItems.push('Bathing');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-BATHING',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Bathing: 5 \u2014 Independent (+5).'
      });
    }
  }
  {
    const val = String(adl.grooming ?? '');
    if (!val) missingItems.push('Grooming');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-GROOMING',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Grooming: 5 \u2014 Independent face/hair/teeth/shaving (+5).'
      });
    }
  }
  {
    const val = String(adl.dressing ?? '');
    if (!val) missingItems.push('Dressing');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-DRESSING',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Dressing: 5 \u2014 Needs help (does half unaided) (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-DRESSING',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Dressing: 10 \u2014 Independent (+10).'
      });
    }
  }
  {
    const val = String(adl.bowels ?? '');
    if (!val) missingItems.push('Bowel control');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-BOWELS',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Bowel control: 5 \u2014 Occasional accident (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-BOWELS',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Bowel control: 10 \u2014 Continent (+10).'
      });
    }
  }
  {
    const val = String(adl.bladder ?? '');
    if (!val) missingItems.push('Bladder control');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-BLADDER',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Bladder control: 5 \u2014 Occasional accident (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-BLADDER',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Bladder control: 10 \u2014 Continent (+10).'
      });
    }
  }
  {
    const val = String(adl.toiletUse ?? '');
    if (!val) missingItems.push('Toilet use');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-TOILETUS',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Toilet use: 5 \u2014 Needs some help (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-TOILETUS',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Toilet use: 10 \u2014 Independent (+10).'
      });
    }
  }
  {
    const val = String(adl.transfers ?? '');
    if (!val) missingItems.push('Transfers (bed to chair and back)');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-TRANSFER',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description:
          'Transfers (bed to chair and back): 5 \u2014 Major help (1\u20132 people) (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-TRANSFER',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description:
          'Transfers (bed to chair and back): 10 \u2014 Minor help (verbal or physical) (+10).'
      });
    } else if (val === '15') {
      rawScore += 15;
      firedRules.push({
        id: 'R-BARTHEL-TRANSFER',
        instrument: 'barthel-index',
        points: 15,
        band: '',
        category: 'adl',
        description: 'Transfers (bed to chair and back): 15 \u2014 Independent (+15).'
      });
    }
  }
  {
    const val = String(adl.mobility ?? '');
    if (!val) missingItems.push('Mobility on level surfaces');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-MOBILITY',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Mobility on level surfaces: 5 \u2014 Wheelchair independent >50 yards (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-MOBILITY',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description:
          'Mobility on level surfaces: 10 \u2014 Walks with help of 1 person >50 yards (+10).'
      });
    } else if (val === '15') {
      rawScore += 15;
      firedRules.push({
        id: 'R-BARTHEL-MOBILITY',
        instrument: 'barthel-index',
        points: 15,
        band: '',
        category: 'adl',
        description:
          'Mobility on level surfaces: 15 \u2014 Independent >50 yards (may use aid) (+15).'
      });
    }
  }
  {
    const val = String(adl.stairs ?? '');
    if (!val) missingItems.push('Stairs');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-BARTHEL-STAIRS',
        instrument: 'barthel-index',
        points: 5,
        band: '',
        category: 'adl',
        description: 'Stairs: 5 \u2014 Needs help (verbal/physical/carrying aid) (+5).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-BARTHEL-STAIRS',
        instrument: 'barthel-index',
        points: 10,
        band: '',
        category: 'adl',
        description: 'Stairs: 10 \u2014 Independent up and down (+10).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
