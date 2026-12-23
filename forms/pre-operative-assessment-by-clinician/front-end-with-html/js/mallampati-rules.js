export function applyMallampatiRules(data) {
  const mp = data.airway.mallampatiClass;
  if (!mp) return [];
  return [
    {
      ruleId: `R-MP-${mp}`,
      instrument: 'mallampati',
      grade: mp,
      category: 'airway',
      description: `Mallampati class ${mp}`
    }
  ];
}
