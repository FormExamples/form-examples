'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Respiration missing + platelets missing -> R-RESPIRATION-NA & R-COAGULATION-NA.
  {
    const s = clone((d) => {
      d.respiration.pao2Mmhg = null;
      d.respiration.fio2 = null;
      d.respiration.pao2Fio2Ratio = null;
      d.coagulation.platelets = null;
    });
    const g = engine.calculateSofaGrade(s);
    assert.equal(g.subScores.respiration, null);
    assert.equal(g.subScores.coagulation, null);
    assert.ok(g.firedRules.some((r) => r.id === 'R-RESPIRATION-NA'));
    assert.ok(g.firedRules.some((r) => r.id === 'R-COAGULATION-NA'));
  }

  // PaO2/FiO2 < 200 without respiratory support -> capped at 2; platelets >= 150 -> 0; GCS < 6 -> 4;
  // dobutamine -> cardiovascular 2; rising SOFA with suspectedInfection === 'no' & recorded baseline.
  {
    const s = clone((d) => {
      d.baseline.baselineSofaTotal = 0;
      d.baseline.suspectedInfection = 'no';
      d.respiration.pao2Fio2Ratio = 150;
      d.respiration.pao2Mmhg = null;
      d.respiration.fio2 = null;
      d.respiration.respiratorySupport = 'no';
      d.coagulation.platelets = 200;
      d.cardiovascular.mapMmhg = 80;
      d.cardiovascular.vasopressor = 'dobutamine';
      d.cardiovascular.vasopressorDose = null;
      d.cns.glasgowComaScale = 5;
    });
    const g = engine.calculateSofaGrade(s);
    assert.equal(g.subScores.respiration, 2);
    assert.equal(g.subScores.coagulation, 0);
    assert.equal(g.subScores.cardiovascular, 2);
    assert.equal(g.subScores.cns, 4);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-RISING-SOFA-001'));
  }

  // Dopamine dose tiers (missing, <=5, >5..<=15, >15), adrenaline missing dose, and suspectedInfection === 'unknown'.
  for (const [vaso, dose, expected] of [
    ['dopamine', null, 2],
    ['dopamine', 4, 2],
    ['dopamine', 10, 3],
    ['dopamine', 20, 4],
    ['adrenaline', null, 3]
  ]) {
    const s = clone((d) => {
      d.baseline.baselineSofaTotal = 0;
      d.baseline.suspectedInfection = 'unknown';
      d.cardiovascular.mapMmhg = 80;
      d.cardiovascular.vasopressor = vaso;
      d.cardiovascular.vasopressorDose = dose;
    });
    const g = engine.calculateSofaGrade(s);
    assert.equal(g.subScores.cardiovascular, expected);
  }

  // Improving trajectory: deltaSofa <= -2.
  {
    const s = clone((d) => {
      d.baseline.baselineSofaTotal = 10;
      d.baseline.suspectedInfection = 'no';
      d.respiration.pao2Fio2Ratio = 450;
      d.respiration.respiratorySupport = 'no';
      d.coagulation.platelets = 220;
      d.liver.bilirubinMgDl = 0.8;
      d.cardiovascular.mapMmhg = 80;
      d.cardiovascular.vasopressor = 'none';
      d.cardiovascular.vasopressorDose = null;
      d.cns.gcs = 15;
      d.renal.creatinineMgDl = 0.9;
      d.renal.urineOutputMlDay = 1500;
    });
    const g = engine.calculateSofaGrade(s);
    assert.ok(g.deltaSofa <= -2);
    assert.ok(g.flaggedIssues.some((f) => f.id === 'F-IMPROVING-TRAJECTORY-001'));
  }

  // Scorer error catch branch when a system section is malformed.
  {
    const s = clone((d) => {
      d.respiration = null;
    });
    const origWarn = console.warn;
    console.warn = () => {};
    try {
      const g = engine.calculateSofaGrade(s);
      assert.equal(g.subScores.respiration, null);
      assert.ok(g.firedRules.some((r) => r.id === 'R-RESPIRATION-ERR'));
    } finally {
      console.warn = origWarn;
    }
  }
};
