import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePackYears(data: Partial<AssessmentData>) {
  const d = data || {};
  const s = d.smoking || ({} as Partial<AssessmentData['smoking']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const age =
    typeof s.ageYears === 'number' && Number.isFinite(s.ageYears) && s.ageYears > 0
      ? s.ageYears
      : null;
  const cigs =
    typeof s.cigarettesPerDay === 'number' &&
    Number.isFinite(s.cigarettesPerDay) &&
    s.cigarettesPerDay >= 0
      ? s.cigarettesPerDay
      : null;
  const yrs =
    typeof s.yearsSmoked === 'number' && Number.isFinite(s.yearsSmoked) && s.yearsSmoked >= 0
      ? s.yearsSmoked
      : null;
  const quitYrs =
    typeof s.yearsSinceQuit === 'number' &&
    Number.isFinite(s.yearsSinceQuit) &&
    s.yearsSinceQuit >= 0
      ? s.yearsSinceQuit
      : null;
  const status = s.smokingStatus || '';

  if (age === null) missingItems.push('Age (years)');
  if (cigs === null) missingItems.push('Average cigarettes per day');
  if (yrs === null) missingItems.push('Total years smoked');
  if (quitYrs === null) missingItems.push('Years since quitting (0 if current/never)');
  if (!status) missingItems.push('Current smoking status');

  let packYears: number | null = null;
  let ldctEligible = false;
  if (age !== null && cigs !== null && yrs !== null && quitYrs !== null && status) {
    packYears = Math.round((cigs / 20) * yrs * 10) / 10;
    ldctEligible =
      age >= 50 &&
      age <= 80 &&
      packYears >= 20 &&
      (status === 'current' || (status === 'former' && quitYrs <= 15));
    firedRules.push({
      id: 'R-SMK-PY',
      instrument: 'pack-years-ldct',
      points: Math.round(packYears),
      band: '',
      category: 'tobacco-exposure',
      description: `Cumulative tobacco exposure = ${packYears} pack-years (${cigs}/day × ${yrs} years; USPSTF LDCT eligible: ${ldctEligible ? 'yes' : 'no'}).`
    });
  }
  return {
    packYears,
    age,
    status,
    yearsSinceQuit: quitYrs,
    ldctEligible,
    firedRules,
    missingItems
  };
}
