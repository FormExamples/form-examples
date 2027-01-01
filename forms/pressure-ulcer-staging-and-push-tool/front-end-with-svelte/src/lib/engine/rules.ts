import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const wound = d.wound || ({} as Partial<AssessmentData['wound']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(wound.npiapStage ?? '');
    if (!val) missingItems.push('NPIAP / EPUAP Pressure Injury Category');
  }
  {
    const val = String(wound.lengthXWidth ?? '');
    if (!val) missingItems.push('PUSH Length \u00d7 Width area score (0\u201310)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 1,
        band: '',
        category: 'dimensions',
        description: 'Area <0.3 cm\u00b2 (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 2,
        band: '',
        category: 'dimensions',
        description: 'Area 0.3–0.6 cm² (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 3,
        band: '',
        category: 'dimensions',
        description: 'Area 0.7\u20131.0 cm\u00b2 (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 4,
        band: '',
        category: 'dimensions',
        description: 'Area 1.1–2.0 cm² (+4).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 5,
        band: '',
        category: 'dimensions',
        description: 'Area 2.1–3.0 cm² (+5).'
      });
    } else if (val === '6') {
      rawScore += 6;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 6,
        band: '',
        category: 'dimensions',
        description: 'Area 3.1\u20134.0 cm\u00b2 (+6).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 7,
        band: '',
        category: 'dimensions',
        description: 'Area 4.1–8.0 cm² (+7).'
      });
    } else if (val === '8') {
      rawScore += 8;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 8,
        band: '',
        category: 'dimensions',
        description: 'Area 8.1\u201312.0 cm\u00b2 (+8).'
      });
    } else if (val === '9') {
      rawScore += 9;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 9,
        band: '',
        category: 'dimensions',
        description: 'Area 12.1–24.0 cm² (+9).'
      });
    } else if (val === '10') {
      rawScore += 10;
      firedRules.push({
        id: 'R-PUSH-AREA',
        instrument: 'push-3-0',
        points: 10,
        band: '',
        category: 'dimensions',
        description: 'Area >24.0 cm\u00b2 (+10).'
      });
    }
  }
  {
    const val = String(wound.exudateAmount ?? '');
    if (!val) missingItems.push('PUSH Exudate amount (0\u20133)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PUSH-EXU',
        instrument: 'push-3-0',
        points: 1,
        band: '',
        category: 'exudate',
        description: 'Light exudate (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PUSH-EXU',
        instrument: 'push-3-0',
        points: 2,
        band: '',
        category: 'exudate',
        description: 'Moderate exudate (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PUSH-EXU',
        instrument: 'push-3-0',
        points: 3,
        band: '',
        category: 'exudate',
        description: 'Heavy exudate (+3).'
      });
    }
  }
  {
    const val = String(wound.tissueType ?? '');
    if (!val) missingItems.push('PUSH Tissue type (0\u20134)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-PUSH-TIS',
        instrument: 'push-3-0',
        points: 1,
        band: '',
        category: 'tissue',
        description: 'Epithelial tissue (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-PUSH-TIS',
        instrument: 'push-3-0',
        points: 2,
        band: '',
        category: 'tissue',
        description: 'Granulation tissue (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-PUSH-TIS',
        instrument: 'push-3-0',
        points: 3,
        band: '',
        category: 'tissue',
        description: 'Slough present (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-PUSH-TIS',
        instrument: 'push-3-0',
        points: 4,
        band: '',
        category: 'tissue',
        description: 'Necrotic tissue / eschar (+4).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
