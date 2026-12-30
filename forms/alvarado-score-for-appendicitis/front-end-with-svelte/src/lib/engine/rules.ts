import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const symptoms = d.symptoms || ({} as Partial<AssessmentData['symptoms']>);
  const signs = d.signs || ({} as Partial<AssessmentData['signs']>);
  const labs = d.labs || ({} as Partial<AssessmentData['labs']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(symptoms.migrationOfPain ?? '');
    if (!val) missingItems.push('Migration of pain to right iliac fossa');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-M',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'symptom',
        description: 'Migration of pain to RIF (+1).'
      });
    }
  }
  {
    const val = String(symptoms.anorexia ?? '');
    if (!val) missingItems.push('Anorexia (loss of appetite)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-A',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'symptom',
        description: 'Anorexia (+1).'
      });
    }
  }
  {
    const val = String(symptoms.nauseaOrVomiting ?? '');
    if (!val) missingItems.push('Nausea or vomiting');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-N',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'symptom',
        description: 'Nausea or vomiting (+1).'
      });
    }
  }
  {
    const val = String(signs.rlqTenderness ?? '');
    if (!val) missingItems.push('Right lower quadrant tenderness');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALV-T',
        instrument: 'alvarado-score',
        points: 2,
        band: '',
        category: 'sign',
        description: 'RLQ / RIF tenderness (+2).'
      });
    }
  }
  {
    const val = String(signs.reboundTenderness ?? '');
    if (!val) missingItems.push('Rebound tenderness (Blumberg sign)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-R',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'sign',
        description: 'Rebound tenderness (+1).'
      });
    }
  }
  {
    const val = String(signs.elevatedTemperature ?? '');
    if (!val) missingItems.push('Elevated temperature (>= 37.3 C)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-E',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'sign',
        description: 'Temperature >= 37.3 C (+1).'
      });
    }
  }
  {
    const val = String(labs.leukocytosis ?? '');
    if (!val) missingItems.push('Leukocytosis (WBC > 10.0 x10^9/L)');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ALV-L',
        instrument: 'alvarado-score',
        points: 2,
        band: '',
        category: 'laboratory',
        description: 'Leukocytosis WBC > 10.0 (+2).'
      });
    }
  }
  {
    const val = String(labs.leftShift ?? '');
    if (!val) missingItems.push('Shift of WBC count to the left (neutrophils > 75%)');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ALV-S',
        instrument: 'alvarado-score',
        points: 1,
        band: '',
        category: 'laboratory',
        description: 'Neutrophilia / left shift > 75% (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
