import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const ciwa = d.ciwa || ({} as Partial<AssessmentData['ciwa']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(ciwa.nauseaVomiting ?? '');
    if (!val) missingItems.push('Nausea and vomiting (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-NAUSEAVO',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'gi',
        description: 'Nausea and vomiting (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-NAUSEAVO',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'gi',
        description: 'Nausea and vomiting (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-NAUSEAVO',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'gi',
        description: 'Nausea and vomiting (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.tremor ?? '');
    if (!val) missingItems.push('Tremor (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-TREMOR',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'motor',
        description: 'Tremor (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-TREMOR',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'motor',
        description: 'Tremor (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-TREMOR',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'motor',
        description: 'Tremor (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.paroxysmalSweats ?? '');
    if (!val) missingItems.push('Paroxysmal sweats (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-PAROXYSM',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Paroxysmal sweats (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-PAROXYSM',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'autonomic',
        description: 'Paroxysmal sweats (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-PAROXYSM',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'autonomic',
        description: 'Paroxysmal sweats (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.anxiety ?? '');
    if (!val) missingItems.push('Anxiety (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-ANXIETY',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'affective',
        description: 'Anxiety (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-ANXIETY',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'affective',
        description: 'Anxiety (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-ANXIETY',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'affective',
        description: 'Anxiety (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.agitation ?? '');
    if (!val) missingItems.push('Agitation (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-AGITATIO',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'motor',
        description: 'Agitation (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-AGITATIO',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'motor',
        description: 'Agitation (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-AGITATIO',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'motor',
        description: 'Agitation (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.tactileDisturbances ?? '');
    if (!val) missingItems.push('Tactile disturbances (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-TACTILED',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'sensory',
        description: 'Tactile disturbances (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-TACTILED',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'sensory',
        description: 'Tactile disturbances (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-TACTILED',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'sensory',
        description: 'Tactile disturbances (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.auditoryDisturbances ?? '');
    if (!val) missingItems.push('Auditory disturbances (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-AUDITORY',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'sensory',
        description: 'Auditory disturbances (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-AUDITORY',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'sensory',
        description: 'Auditory disturbances (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-AUDITORY',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'sensory',
        description: 'Auditory disturbances (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.visualDisturbances ?? '');
    if (!val) missingItems.push('Visual disturbances (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-VISUALDI',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'sensory',
        description: 'Visual disturbances (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-VISUALDI',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'sensory',
        description: 'Visual disturbances (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-VISUALDI',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'sensory',
        description: 'Visual disturbances (0\u20137): severe (+7).'
      });
    }
  }
  {
    const val = String(ciwa.headache ?? '');
    if (!val) missingItems.push('Headache / fullness in head (0\u20137)');
    else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-CIWA-HEADACHE',
        instrument: 'ciwa-ar',
        points: 2,
        band: '',
        category: 'somatic',
        description: 'Headache / fullness in head (0\u20137): mild (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-CIWA-HEADACHE',
        instrument: 'ciwa-ar',
        points: 4,
        band: '',
        category: 'somatic',
        description: 'Headache / fullness in head (0\u20137): moderate (+4).'
      });
    } else if (val === '7') {
      rawScore += 7;
      firedRules.push({
        id: 'R-CIWA-HEADACHE',
        instrument: 'ciwa-ar',
        points: 7,
        band: '',
        category: 'somatic',
        description: 'Headache / fullness in head (0\u20137): severe (+7).'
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
