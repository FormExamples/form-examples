import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const ciwa = d.ciwa || ({} as Partial<AssessmentData['ciwa']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  // [field, label, rule id, category]: each is scored with any whole number from 0 to 7.
  const symptoms = [
    ['nauseaVomiting', 'Nausea and vomiting (0\u20137)', 'R-CIWA-NAUSEAVO', 'gi'],
    ['tremor', 'Tremor (0\u20137)', 'R-CIWA-TREMOR', 'motor'],
    ['paroxysmalSweats', 'Paroxysmal sweats (0\u20137)', 'R-CIWA-PAROXYSM', 'autonomic'],
    ['anxiety', 'Anxiety (0\u20137)', 'R-CIWA-ANXIETY', 'affective'],
    ['agitation', 'Agitation (0\u20137)', 'R-CIWA-AGITATIO', 'motor'],
    ['tactileDisturbances', 'Tactile disturbances (0\u20137)', 'R-CIWA-TACTILED', 'sensory'],
    ['auditoryDisturbances', 'Auditory disturbances (0\u20137)', 'R-CIWA-AUDITORY', 'sensory'],
    ['visualDisturbances', 'Visual disturbances (0\u20137)', 'R-CIWA-VISUALDI', 'sensory'],
    ['headache', 'Headache / fullness in head (0\u20137)', 'R-CIWA-HEADACHE', 'somatic']
  ];
  const severity: Record<number, string> = { 2: 'mild', 4: 'moderate', 7: 'severe' };
  for (const [key, label, id, category] of symptoms) {
    const val = String(ciwa[key as keyof typeof ciwa] ?? '');
    const points = Number(val);
    if (!val) missingItems.push(label);
    else if (Number.isInteger(points) && points > 0 && points <= 7) {
      rawScore += points;
      const word = severity[points] ? `${severity[points]} ` : '';
      firedRules.push({
        id,
        instrument: 'ciwa-ar',
        points,
        band: '',
        category,
        description: `${label}: ${word}(+${points}).`
      });
    }
  }
  {
    const val = String(ciwa.orientation ?? '');
    if (!val) missingItems.push('Orientation and clouding of sensorium (0\u20134)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-CIWA-ORIENTAT',
        instrument: 'ciwa-ar',
        points: 1,
        band: '',
        category: 'cognition',
        description: 'Mildly uncertain orientation (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-ORIENTAT',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'cognition',
        description: 'Disoriented for date <=2 days (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-CIWA-ORIENTAT',
        instrument: 'ciwa-ar',
        points: 3,
        band: '',
        category: 'cognition',
        description: 'Disoriented for date >2 days (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-ORIENTAT',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'cognition',
        description: 'Disoriented for place/person (+4).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
