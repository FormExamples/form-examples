'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const normal = personas.find((p) => p.name === 'Normal complete blood count and coagulation panel');
  assert.ok(normal, 'expected normal persona');

  const clone = (mut) => {
    const s = structuredClone(normal.state);
    mut(s);
    return s;
  };

  // Severe leukopenia (WBC < 1.0) -> critical + FLAG-CBC-002.
  {
    const s = clone((d) => {
      d.bloodCountAnalysis.whiteBloodCellCount = 0.8;
    });
    const r = engine.gradeAssessment(s);
    assert.equal(r.abnormalityLevel, 'critical');
    assert.ok(r.firedRules.some((rule) => rule.id === 'HEM-021'));
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-CBC-002'));
  }

  // Polycythemia (Hb > 18.5) -> moderate/severe + FLAG-CBC-003.
  {
    const s = clone((d) => {
      d.bloodCountAnalysis.hemoglobin = 19.2;
    });
    const r = engine.gradeAssessment(s);
    assert.equal(r.abnormalityLevel, 'moderateAbnormality');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-CBC-003'));
  }

  // Severe leukocytosis (WBC > 30.0) -> critical + FLAG-CBC-006.
  {
    const s = clone((d) => {
      d.bloodCountAnalysis.whiteBloodCellCount = 34.0;
    });
    const r = engine.gradeAssessment(s);
    assert.equal(r.abnormalityLevel, 'critical');
    assert.ok(r.firedRules.some((rule) => rule.id === 'HEM-003'));
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-CBC-006'));
  }

  // Missing each core CBC result withholds normal ('draft', score null, FLAG-INCOMPLETE-001).
  for (const field of ['hemoglobin', 'whiteBloodCellCount', 'plateletCount']) {
    const s = clone((d) => {
      d.bloodCountAnalysis[field] = null;
    });
    const r = engine.gradeAssessment(s);
    assert.equal(r.abnormalityLevel, 'draft');
    assert.equal(r.abnormalityScore, null);
    assert.equal(r.provisional, false);
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }

  // Abnormal result while a core CBC field is missing -> provisional non-normal level.
  {
    const s = clone((d) => {
      d.bloodCountAnalysis.hemoglobin = 10.5;
      d.bloodCountAnalysis.plateletCount = null;
    });
    const r = engine.gradeAssessment(s);
    assert.equal(r.abnormalityLevel, 'moderateAbnormality');
    assert.equal(r.provisional, true);
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
