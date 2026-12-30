import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const fep = d.fep || ({} as Partial<AssessmentData['fep']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(fep.licenceGroup ?? '');
    if (!val) missingItems.push('Driving licence entitlement');
    else if (val === 'group-2') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FEP1-GRP',
        instrument: 'dvla-fep1',
        points: 2,
        band: '',
        category: 'licence',
        description:
          'Group 2 (lorry/bus) 5\u201310 year statutory seizure-free standards apply (+2).'
      });
    }
  }
  {
    const val = String(fep.seizureHistory ?? '');
    if (!val) missingItems.push('Seizure classification & recency');
    else if (val === 'asleep-only-pattern-over-1y') {
      rawScore += 1;
      firedRules.push({
        id: 'R-FEP1-SZ',
        instrument: 'dvla-fep1',
        points: 1,
        band: '',
        category: 'seizures',
        description:
          'Established asleep-only seizure pattern (>1 year) \u2014 review DVLA Group 1 concession (+1).'
      });
    } else if (val === 'first-unprovoked-under-6m') {
      rawScore += 4;
      firedRules.push({
        id: 'R-FEP1-SZ',
        instrument: 'dvla-fep1',
        points: 4,
        band: '',
        category: 'seizures',
        description:
          'First unprovoked seizure within 6 months \u2014 statutory 6-month driving bar (+4).'
      });
    } else if (val === 'established-epilepsy-seizure-under-12m') {
      rawScore += 5;
      firedRules.push({
        id: 'R-FEP1-SZ',
        instrument: 'dvla-fep1',
        points: 5,
        band: '',
        category: 'seizures',
        description:
          'Established epilepsy with waking seizure within 12 months \u2014 statutory 12-month bar (+5).'
      });
    }
  }
  {
    const val = String(fep.medicationWithdrawalActive ?? '');
    if (!val)
      missingItems.push(
        'Active anti-seizure medication (ASM) withdrawal or change within past 6 months'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FEP1-ASM',
        instrument: 'dvla-fep1',
        points: 2,
        band: '',
        category: 'medication',
        description:
          'ASM withdrawal/change \u2014 DVLA advises not driving during withdrawal and for 6 months after (+2).'
      });
    }
  }
  {
    const val = String(fep.structuralBrainLesion ?? '');
    if (!val)
      missingItems.push(
        'Underlying structural brain lesion / epileptogenic EEG increasing recurrence risk > 20%/yr'
      );
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-FEP1-MRI',
        instrument: 'dvla-fep1',
        points: 2,
        band: '',
        category: 'imaging',
        description:
          'High-risk structural lesion or epileptiform EEG \u2014 extends Group 1 bar to 12 months (+2).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
