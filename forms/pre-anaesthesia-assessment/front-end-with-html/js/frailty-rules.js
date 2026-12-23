export function applyFrailtyRules(data) {
  const cfs = data.functionalCapacity.clinicalFrailtyScale;
  if (cfs === null) return [];
  return [
    {
      ruleId: `R-CFS-${cfs}`,
      instrument: 'frailty',
      grade: String(cfs),
      category: 'functional',
      description: `Clinical Frailty Scale ${cfs}`
    }
  ];
}
