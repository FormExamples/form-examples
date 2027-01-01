import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const croup = d.croup || ({} as Partial<AssessmentData['croup']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(croup.stridor ?? '');
    if (!val) missingItems.push('Inspiratory stridor');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WC-STR',
        instrument: 'westley-croup',
        points: 1,
        band: '',
        category: 'airway',
        description: 'Stridor when agitated (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WC-STR',
        instrument: 'westley-croup',
        points: 2,
        band: '',
        category: 'airway',
        description: 'Stridor at rest (+2).'
      });
    }
  }
  {
    const val = String(croup.retractions ?? '');
    if (!val) missingItems.push('Chest wall retractions');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WC-RET',
        instrument: 'westley-croup',
        points: 1,
        band: '',
        category: 'breathing',
        description: 'Mild retractions (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WC-RET',
        instrument: 'westley-croup',
        points: 2,
        band: '',
        category: 'breathing',
        description: 'Moderate retractions (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-WC-RET',
        instrument: 'westley-croup',
        points: 3,
        band: '',
        category: 'breathing',
        description: 'Severe retractions (+3).'
      });
    }
  }
  {
    const val = String(croup.airEntry ?? '');
    if (!val) missingItems.push('Air entry on auscultation');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-WC-AIR',
        instrument: 'westley-croup',
        points: 1,
        band: '',
        category: 'breathing',
        description: 'Decreased air entry (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-WC-AIR',
        instrument: 'westley-croup',
        points: 2,
        band: '',
        category: 'breathing',
        description: 'Markedly decreased air entry (+2).'
      });
    }
  }
  {
    const val = String(croup.cyanosis ?? '');
    if (!val) missingItems.push('Cyanosis');
    else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-WC-CYA',
        instrument: 'westley-croup',
        points: 4,
        band: '',
        category: 'oxygenation',
        description: 'Cyanosis with agitation (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WC-CYA',
        instrument: 'westley-croup',
        points: 5,
        band: '',
        category: 'oxygenation',
        description: 'Cyanosis at rest (+5).'
      });
    }
  }
  {
    const val = String(croup.consciousness ?? '');
    if (!val) missingItems.push('Level of consciousness');
    else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-WC-LOC',
        instrument: 'westley-croup',
        points: 5,
        band: '',
        category: 'neurologic',
        description: 'Disoriented / altered consciousness (+5).'
      });
    }
  }
  const totalScore = rawScore;
  // A danger sign alone decides the band: it scores only 4 or 5 of 17.
  const dangerSign =
    String(croup.consciousness ?? '') === '5' || ['4', '5'].includes(String(croup.cyanosis ?? ''));
  if (dangerSign && totalScore < 12) {
    firedRules.push({
      id: 'R-WC-DANGER',
      instrument: 'westley-croup',
      points: 0,
      band: 'impending-respiratory-failure',
      category: 'danger-sign',
      description:
        'Altered consciousness or cyanosis: impending respiratory failure whatever the total score.'
    });
  }
  return { rawScore, totalScore, dangerSign, firedRules, missingItems };
}
