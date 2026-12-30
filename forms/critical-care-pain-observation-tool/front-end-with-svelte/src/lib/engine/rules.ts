import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const cpot = d.cpot || ({} as Partial<AssessmentData['cpot']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(cpot.facialExpression ?? '');
    if (!val) missingItems.push('1. Facial expression');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CPOT-FACIALEX',
        instrument: 'cpot-scale',
        points: 1,
        band: '',
        category: 'icu-pain',
        description:
          '1. Facial expression: 1 \u2014 Tense (frowning, brow lowering, orbit tightening) (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CPOT-FACIALEX',
        instrument: 'cpot-scale',
        points: 2,
        band: '',
        category: 'icu-pain',
        description:
          '1. Facial expression: 2 \u2014 Grimacing (tightly closed eyes, biting endotracheal tube) (+2).'
      });
    }
  }
  {
    const val = String(cpot.bodyMovements ?? '');
    if (!val) missingItems.push('2. Body movements');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CPOT-BODYMOVE',
        instrument: 'cpot-scale',
        points: 1,
        band: '',
        category: 'icu-pain',
        description:
          '2. Body movements: 1 \u2014 Protection (slow cautious movements, touching pain site) (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CPOT-BODYMOVE',
        instrument: 'cpot-scale',
        points: 2,
        band: '',
        category: 'icu-pain',
        description:
          '2. Body movements: 2 \u2014 Restlessness / agitation (pulling tubes, thrashing) (+2).'
      });
    }
  }
  {
    const val = String(cpot.muscleTension ?? '');
    if (!val)
      missingItems.push('3. Muscle tension (passive flexion/extension of upper extremities)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CPOT-MUSCLETE',
        instrument: 'cpot-scale',
        points: 1,
        band: '',
        category: 'icu-pain',
        description:
          '3. Muscle tension (passive flexion/extension of upper extremities): 1 \u2014 Tense, rigid (resistance to passive movement) (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CPOT-MUSCLETE',
        instrument: 'cpot-scale',
        points: 2,
        band: '',
        category: 'icu-pain',
        description:
          '3. Muscle tension (passive flexion/extension of upper extremities): 2 \u2014 Very tense or rigid (strong resistance / inability to complete) (+2).'
      });
    }
  }
  {
    const val = String(cpot.ventilatorOrVocalization ?? '');
    if (!val)
      missingItems.push('4. Compliance with ventilator (intubated) OR vocalization (extubated)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CPOT-VENTILAT',
        instrument: 'cpot-scale',
        points: 1,
        band: '',
        category: 'icu-pain',
        description:
          '4. Compliance with ventilator (intubated) OR vocalization (extubated): 1 \u2014 Coughing but tolerating / sighing, moaning (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CPOT-VENTILAT',
        instrument: 'cpot-scale',
        points: 2,
        band: '',
        category: 'icu-pain',
        description:
          '4. Compliance with ventilator (intubated) OR vocalization (extubated): 2 \u2014 Fighting ventilator / crying out, sobbing (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
