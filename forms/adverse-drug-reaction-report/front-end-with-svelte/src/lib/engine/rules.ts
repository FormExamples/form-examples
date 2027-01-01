import type { AssessmentData, FiredRule } from './types.js';

// ICH E2A seriousness criteria that make a suspected reaction "serious".
export const SERIOUS_REACTIONS: Record<string, string> = {
  hospitalisation: 'caused or prolonged hospitalization',
  'life-threatening': 'life-threatening',
  fatal: 'fatal',
  disability: 'persistent or significant disability',
  'congenital-anomaly': 'congenital anomaly'
};

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const naranjo = d.naranjo || ({} as Partial<AssessmentData['naranjo']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(naranjo.priorConclusiveReports ?? '');
    if (!val) missingItems.push('1. Are there previous conclusive reports on this reaction?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q01',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Prior conclusive reports (+1).'
      });
    }
  }
  {
    const val = String(naranjo.appearedAfterDrug ?? '');
    if (!val)
      missingItems.push('2. Did the adverse event appear after the suspected drug was given?');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NAR-Q02',
        instrument: 'naranjo-adr',
        points: 2,
        band: '',
        category: 'causality',
        description: 'Event followed suspected drug (+2).'
      });
    } else if (val === 'no') {
      rawScore += -1;
      firedRules.push({
        id: 'R-NAR-Q02',
        instrument: 'naranjo-adr',
        points: -1,
        band: '',
        category: 'causality',
        description: 'Event did not follow drug (-1).'
      });
    }
  }
  {
    const val = String(naranjo.improvedOnDiscontinuation ?? '');
    if (!val)
      missingItems.push(
        '3. Did the reaction improve when the drug was discontinued or antagonist given?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q03',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Improved on dechallenge (+1).'
      });
    }
  }
  {
    const val = String(naranjo.reappearedOnRechallenge ?? '');
    if (!val) missingItems.push('4. Did the reaction reappear when the drug was readministered?');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NAR-Q04',
        instrument: 'naranjo-adr',
        points: 2,
        band: '',
        category: 'causality',
        description: 'Reappeared on rechallenge (+2).'
      });
    } else if (val === 'no') {
      rawScore += -1;
      firedRules.push({
        id: 'R-NAR-Q04',
        instrument: 'naranjo-adr',
        points: -1,
        band: '',
        category: 'causality',
        description: 'Did not reappear on rechallenge (-1).'
      });
    }
  }
  {
    const val = String(naranjo.alternativeCausesPresent ?? '');
    if (!val)
      missingItems.push('5. Are there alternative causes that could have caused the reaction?');
    else if (val === 'yes') {
      rawScore += -1;
      firedRules.push({
        id: 'R-NAR-Q05',
        instrument: 'naranjo-adr',
        points: -1,
        band: '',
        category: 'causality',
        description: 'Alternative causes present (-1).'
      });
    } else if (val === 'no') {
      rawScore += 2;
      firedRules.push({
        id: 'R-NAR-Q05',
        instrument: 'naranjo-adr',
        points: 2,
        band: '',
        category: 'causality',
        description: 'No alternative causes (+2).'
      });
    }
  }
  {
    const val = String(naranjo.reappearedWithPlacebo ?? '');
    if (!val) missingItems.push('6. Did the reaction reappear when a placebo was given?');
    else if (val === 'yes') {
      rawScore += -1;
      firedRules.push({
        id: 'R-NAR-Q06',
        instrument: 'naranjo-adr',
        points: -1,
        band: '',
        category: 'causality',
        description: 'Reappeared with placebo (-1).'
      });
    } else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q06',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Did not reappear with placebo (+1).'
      });
    }
  }
  {
    const val = String(naranjo.toxicDrugConcentration ?? '');
    if (!val)
      missingItems.push('7. Was the drug detected in blood/fluids in toxic concentrations?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q07',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Toxic concentration confirmed (+1).'
      });
    }
  }
  {
    const val = String(naranjo.doseResponseRelationship ?? '');
    if (!val)
      missingItems.push(
        '8. Was the reaction more severe when dose increased or less severe when decreased?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q08',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Dose-response relationship observed (+1).'
      });
    }
  }
  {
    const val = String(naranjo.similarPriorReaction ?? '');
    if (!val)
      missingItems.push(
        '9. Did the patient have a similar reaction to the same or similar drugs previously?'
      );
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q09',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Similar previous reaction (+1).'
      });
    }
  }
  {
    const val = String(naranjo.confirmedByObjectiveEvidence ?? '');
    if (!val) missingItems.push('10. Was the adverse event confirmed by objective evidence?');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-NAR-Q10',
        instrument: 'naranjo-adr',
        points: 1,
        band: '',
        category: 'causality',
        description: 'Confirmed by objective evidence (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
