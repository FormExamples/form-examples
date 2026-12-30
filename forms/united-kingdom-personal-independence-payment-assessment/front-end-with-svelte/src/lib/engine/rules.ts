import type { AssessmentData, FiredRule } from './types.js';

// UK Personal Independence Payment (PIP2 — Social Security (PIP) Regulations 2013)
// 10 Daily Living activities (Standard 8-11 pts, Enhanced >=12 pts) + 2 Mobility activities (Standard 8-11 pts, Enhanced >=12 pts).
export function evaluatePip(data: Partial<AssessmentData>) {
  const d = data || {};
  const dl = d.dailyLiving || ({} as Partial<AssessmentData['dailyLiving']>);
  const mob = d.mobility || ({} as Partial<AssessmentData['mobility']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const dlFields: [keyof AssessmentData['dailyLiving'], string][] = [
    ['preparingFood', '1. Preparing food'],
    ['takingNutrition', '2. Taking nutrition'],
    ['managingTherapy', '3. Managing therapy or monitoring a health condition'],
    ['washingBathing', '4. Washing and bathing'],
    ['managingToilet', '5. Managing toilet needs or incontinence'],
    ['dressingUndressing', '6. Dressing and undressing'],
    ['communicatingVerbally', '7. Communicating verbally'],
    ['readingUnderstanding', '8. Reading and understanding signs/symbols/words'],
    ['engagingFaceToFace', '9. Engaging with other people face to face'],
    ['budgetingDecisions', '10. Making budgeting decisions']
  ];
  let dailyLivingPoints = 0;
  for (const [k, lbl] of dlFields) {
    const v = String(dl[k] ?? '');
    if (!v) missingItems.push(lbl);
    else {
      const pts = Number(v);
      dailyLivingPoints += pts;
      if (pts > 0) {
        firedRules.push({
          id: `R-PIP-DL-${k.toUpperCase().slice(0, 6)}`,
          instrument: 'pip-daily-living',
          points: pts,
          band: '',
          category: 'daily-living',
          description: `${lbl}: +${pts} PIP descriptor point(s).`
        });
      }
    }
  }

  const mobFields: [keyof AssessmentData['mobility'], string][] = [
    ['planningFollowingJourneys', '11. Planning and following journeys'],
    ['movingAround', '12. Moving around']
  ];
  let mobilityPoints = 0;
  for (const [k, lbl] of mobFields) {
    const v = String(mob[k] ?? '');
    if (!v) missingItems.push(lbl);
    else {
      const pts = Number(v);
      mobilityPoints += pts;
      if (pts > 0) {
        firedRules.push({
          id: `R-PIP-MOB-${k.toUpperCase().slice(0, 6)}`,
          instrument: 'pip-mobility',
          points: pts,
          band: '',
          category: 'mobility',
          description: `${lbl}: +${pts} PIP descriptor point(s).`
        });
      }
    }
  }

  const dailyLivingRate =
    dailyLivingPoints >= 12 ? 'enhanced' : dailyLivingPoints >= 8 ? 'standard' : 'none';
  const mobilityRate =
    mobilityPoints >= 12 ? 'enhanced' : mobilityPoints >= 8 ? 'standard' : 'none';

  return {
    dailyLivingPoints,
    mobilityPoints,
    totalPoints: dailyLivingPoints + mobilityPoints,
    dailyLivingRate,
    mobilityRate,
    firedRules,
    missingItems
  };
}
