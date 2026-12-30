import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const cows = d.cows || ({} as Partial<AssessmentData['cows']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(cows.restingPulse ?? '');
    if (!val) missingItems.push('Resting pulse rate');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-RESTINGP',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'autonomic',
        description: 'Resting pulse rate: 1 \u2014 81\u2013100 bpm (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-RESTINGP',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Resting pulse rate: 2 \u2014 101\u2013120 bpm (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-RESTINGP',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'autonomic',
        description: 'Resting pulse rate: 4 \u2014 >120 bpm (+4).'
      });
    }
  }
  {
    const val = String(cows.sweating ?? '');
    if (!val) missingItems.push('Sweating (past 30 min)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-SWEATING',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'autonomic',
        description: 'Sweating (past 30 min): 1 \u2014 Chills/flushing (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-SWEATING',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Sweating (past 30 min): 2 \u2014 Flushed/moist (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-COWS-SWEATING',
        instrument: 'cows-scale',
        points: 3,
        band: '',
        category: 'autonomic',
        description: 'Sweating (past 30 min): 3 \u2014 Beads on brow (+3).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-SWEATING',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'autonomic',
        description: 'Sweating (past 30 min): 4 \u2014 Streaming sweat (+4).'
      });
    }
  }
  {
    const val = String(cows.restlessness ?? '');
    if (!val) missingItems.push('Restlessness');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-RESTLESS',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'motor',
        description: 'Restlessness: 1 \u2014 Difficulty sitting still (+1).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-COWS-RESTLESS',
        instrument: 'cows-scale',
        points: 3,
        band: '',
        category: 'motor',
        description: 'Restlessness: 3 \u2014 Frequent shifting (+3).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-COWS-RESTLESS',
        instrument: 'cows-scale',
        points: 5,
        band: '',
        category: 'motor',
        description: 'Restlessness: 5 \u2014 Unable to sit still (+5).'
      });
    }
  }
  {
    const val = String(cows.pupilSize ?? '');
    if (!val) missingItems.push('Pupil size');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-PUPILSIZ',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'autonomic',
        description: 'Pupil size: 1 \u2014 Possibly larger (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-PUPILSIZ',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Pupil size: 2 \u2014 Moderately dilated (+2).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-COWS-PUPILSIZ',
        instrument: 'cows-scale',
        points: 5,
        band: '',
        category: 'autonomic',
        description: 'Pupil size: 5 \u2014 Maximal dilation (+5).'
      });
    }
  }
  {
    const val = String(cows.boneJointAches ?? '');
    if (!val) missingItems.push('Bone or joint aches');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-BONEJOIN',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'somatic',
        description: 'Bone or joint aches: 1 \u2014 Mild diffuse (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-BONEJOIN',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'somatic',
        description: 'Bone or joint aches: 2 \u2014 Severe diffuse (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-BONEJOIN',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'somatic',
        description: 'Bone or joint aches: 4 \u2014 Rubbing joints/unable to sit (+4).'
      });
    }
  }
  {
    const val = String(cows.runnyNoseTearing ?? '');
    if (!val) missingItems.push('Runny nose or tearing');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-RUNNYNOS',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'autonomic',
        description: 'Runny nose or tearing: 1 \u2014 Nasal stuffiness/moist eyes (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-RUNNYNOS',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Runny nose or tearing: 2 \u2014 Running nose/tearing (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-RUNNYNOS',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'autonomic',
        description: 'Runny nose or tearing: 4 \u2014 Constantly running (+4).'
      });
    }
  }
  {
    const val = String(cows.giUpset ?? '');
    if (!val) missingItems.push('GI upset (past 30 min)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-GIUPSET',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'gi',
        description: 'GI upset (past 30 min): 1 \u2014 Stomach cramps (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-GIUPSET',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'gi',
        description: 'GI upset (past 30 min): 2 \u2014 Nausea/loose stool (+2).'
      });
    } else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-COWS-GIUPSET',
        instrument: 'cows-scale',
        points: 3,
        band: '',
        category: 'gi',
        description: 'GI upset (past 30 min): 3 \u2014 Vomiting or diarrhoea (+3).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-COWS-GIUPSET',
        instrument: 'cows-scale',
        points: 5,
        band: '',
        category: 'gi',
        description: 'GI upset (past 30 min): 5 \u2014 Multiple vomiting/diarrhoea (+5).'
      });
    }
  }
  {
    const val = String(cows.tremor ?? '');
    if (!val) missingItems.push('Tremor (outstretched hands)');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-TREMOR',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'motor',
        description: 'Tremor (outstretched hands): 1 \u2014 Felt, not observed (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-TREMOR',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'motor',
        description: 'Tremor (outstretched hands): 2 \u2014 Slight tremor (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-TREMOR',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'motor',
        description: 'Tremor (outstretched hands): 4 \u2014 Gross tremor/twitching (+4).'
      });
    }
  }
  {
    const val = String(cows.yawning ?? '');
    if (!val) missingItems.push('Yawning during observation');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-YAWNING',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'autonomic',
        description: 'Yawning during observation: 1 \u2014 Once or twice (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-YAWNING',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'autonomic',
        description: 'Yawning during observation: 2 \u2014 Three or more (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-YAWNING',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'autonomic',
        description: 'Yawning during observation: 4 \u2014 Several times/minute (+4).'
      });
    }
  }
  {
    const val = String(cows.anxietyIrritability ?? '');
    if (!val) missingItems.push('Anxiety or irritability');
    else if (val === '1') {
      rawScore += 1;
      firedRules.push({
        id: 'R-COWS-ANXIETYI',
        instrument: 'cows-scale',
        points: 1,
        band: '',
        category: 'affective',
        description: 'Anxiety or irritability: 1 \u2014 Increasing irritability (+1).'
      });
    } else if (val === '2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-COWS-ANXIETYI',
        instrument: 'cows-scale',
        points: 2,
        band: '',
        category: 'affective',
        description: 'Anxiety or irritability: 2 \u2014 Obviously irritable/anxious (+2).'
      });
    } else if (val === '4') {
      rawScore += 4;
      firedRules.push({
        id: 'R-COWS-ANXIETYI',
        instrument: 'cows-scale',
        points: 4,
        band: '',
        category: 'affective',
        description: 'Anxiety or irritability: 4 \u2014 Participation difficult (+4).'
      });
    }
  }
  {
    const val = String(cows.goosefleshSkin ?? '');
    if (!val) missingItems.push('Gooseflesh skin (piloerection)');
    else if (val === '3') {
      rawScore += 3;
      firedRules.push({
        id: 'R-COWS-GOOSEFLE',
        instrument: 'cows-scale',
        points: 3,
        band: '',
        category: 'autonomic',
        description:
          'Gooseflesh skin (piloerection): 3 \u2014 Piloerection felt/hairs standing (+3).'
      });
    } else if (val === '5') {
      rawScore += 5;
      firedRules.push({
        id: 'R-COWS-GOOSEFLE',
        instrument: 'cows-scale',
        points: 5,
        band: '',
        category: 'autonomic',
        description: 'Gooseflesh skin (piloerection): 5 \u2014 Prominent piloerection (+5).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
