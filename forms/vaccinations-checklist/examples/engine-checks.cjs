const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'Fully immunised primary-school teacher');
  const fields = [
    ['demographics', 'occupationCategory'],
    ['influenzaVaccination', 'fluVaccineCurrentSeason'],
    ['covid19Vaccination', 'covidPrimaryCourse'],
    ['contraindicationsAllergies', 'liveVaccineContraindicated'],
    ['scheduleCompliance', 'activeExposureIncident'],
  ];
  for (const [section, field] of fields) {
    const draft = structuredClone(state);
    draft[section][field] = '';
    const grade = engine.calculateVaccinationGrade(draft);
    assert.equal(grade.complianceStatus, '', field);
    assert.equal(grade.overallRisk, '', field);
    assert(grade.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'), field);
  }

  if (side === 'html') {
    // The HTML wizard also exposes a simplified summary.
    const statuses = {
      '': '', 'fully-immunised': 'compliant', 'partially-immunised': 'partial',
      'non-compliant': 'non-compliant', contraindicated: 'non-compliant',
    };
    for (const p of personas) {
      const summary = engine.gradeChecklist(p.state);
      assert.equal(summary.status, statuses[p.expected.complianceStatus], p.name);
      assert.deepEqual(summary.missingVaccinations, p.expected.missingVaccinations);
      assert.deepEqual(summary.firedRules, p.expected.firedRules);
    }
  }
};
