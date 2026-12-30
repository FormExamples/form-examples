import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const control = d.control || ({} as Partial<AssessmentData['control']>);
  const risk = d.risk || ({} as Partial<AssessmentData['risk']>);
  const care = d.care || ({} as Partial<AssessmentData['care']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(control.rcpDifficultySleeping ?? '');
    if (!val) missingItems.push('RCP Q1: difficulty sleeping due to asthma');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-RCP-01',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'symptom-control',
        description: 'Difficulty sleeping because of asthma symptoms (RCP3Q +1).'
      });
    }
  }
  {
    const val = String(control.rcpDaytimeSymptoms ?? '');
    if (!val) missingItems.push('RCP Q2: daytime asthma symptoms');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-RCP-02',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'symptom-control',
        description: 'Usual asthma symptoms during the day (RCP3Q +1).'
      });
    }
  }
  {
    const val = String(control.rcpActivityInterference ?? '');
    if (!val) missingItems.push('RCP Q3: interference with usual activities');
    else if (val === 'yes') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-RCP-03',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'symptom-control',
        description: 'Asthma interfered with usual activities (RCP3Q +1).'
      });
    }
  }
  {
    const val = String(risk.sabaOveruse ?? '');
    if (!val) missingItems.push('SABA reliever overuse (>=3 canisters/year)');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-ASTHMA-SABA-01',
        instrument: 'asthma-annual-review',
        points: 2,
        band: '',
        category: 'medication-risk',
        description:
          'High SABA reliever use (>=3 canisters in 12 months) \u2014 strong mortality/exacerbation marker.'
      });
    }
  }
  {
    const val = String(risk.oralSteroidCourses ?? '');
    if (!val) missingItems.push('Oral corticosteroid courses in past 12 months');
    else if (val === 'two-or-more') {
      rawScore += 3;
      firedRules.push({
        id: 'R-ASTHMA-OCS-01',
        instrument: 'asthma-annual-review',
        points: 3,
        band: '',
        category: 'exacerbation-history',
        description:
          'Two or more oral corticosteroid courses in past 12 months \u2014 severe exacerbation risk.'
      });
    } else if (val === 'one') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-OCS-01',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'exacerbation-history',
        description: 'One oral corticosteroid course in past 12 months.'
      });
    }
  }
  {
    const val = String(risk.edOrHospitalAdmission ?? '');
    if (!val) missingItems.push('ED attendance or hospital admission for asthma in past 12 months');
    else if (val === 'yes') {
      rawScore += 3;
      firedRules.push({
        id: 'R-ASTHMA-ADM-01',
        instrument: 'asthma-annual-review',
        points: 3,
        band: '',
        category: 'exacerbation-history',
        description: 'Recent ED attendance or hospital admission for asthma.'
      });
    }
  }
  {
    const val = String(care.inhalerTechniqueSatisfactory ?? '');
    if (!val) missingItems.push('Inhaler technique checked and satisfactory');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-INH-01',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'care-process',
        description: 'Inhaler technique unsatisfactory \u2014 coaching or device switch needed.'
      });
    }
  }
  {
    const val = String(care.actionPlanCurrent ?? '');
    if (!val) missingItems.push('Written personalized asthma action plan (PAAP) current');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-ASTHMA-PAAP-01',
        instrument: 'asthma-annual-review',
        points: 1,
        band: '',
        category: 'care-process',
        description: 'No up-to-date written personalized asthma action plan.'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
