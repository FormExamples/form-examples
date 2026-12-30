// US DOL WH-380-E FMLA Medical Certification (29 CFR 825.113-115) rules.
export function evaluateFmla(data) {
  const d = data || {};
  const med = d.medical || {};
  const wrk = d.work || {};
  const firedRules = [];
  const missingItems = [];

  const qualChecks = [
    ['inpatientCare', 'R-FMLA-INPAT', 'Inpatient care (29 CFR 825.114)'],
    ['incapacityPlusTreatment', 'R-FMLA-INCAP', 'Incapacity >3 consecutive days + continuing treatment'],
    ['pregnancyOrPrenatal', 'R-FMLA-PREG', 'Pregnancy or prenatal care'],
    ['chronicCondition', 'R-FMLA-CHRON', 'Chronic serious health condition'],
    ['permanentOrMultipleTreatments', 'R-FMLA-PERM', 'Permanent/long-term or multiple treatments']
  ];
  let qualifyingCategories = 0;
  for (const [k, rid, desc] of qualChecks) {
    if (!med[k]) missingItems.push(desc);
    else if (med[k] === 'yes') {
      qualifyingCategories += 1;
      firedRules.push({ id: rid, instrument: 'fmla-wh380e', points: 2, band: 'certified-serious-condition', category: 'qualifying-category', description: `Qualifying serious health condition: ${desc}.` });
    }
  }
  if (!wrk.unableEssentialFunctions) missingItems.push('ability to perform essential job functions');
  if (!wrk.leaveScheduleType) missingItems.push('leave schedule type');
  if (!wrk.providerSigned) missingItems.push('healthcare provider signature');

  return {
    qualifyingCategories,
    unableEssentialFunctions: wrk.unableEssentialFunctions,
    leaveScheduleType: wrk.leaveScheduleType,
    providerSigned: wrk.providerSigned,
    ginaGeneticInfoExcluded: wrk.ginaGeneticInfoExcluded,
    firedRules,
    missingItems
  };
}
