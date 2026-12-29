'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: fit } = personas.find((p) => p.name === 'fit-for-duty-expert');

  function run(mut) {
    const s = structuredClone(fit);
    mut(s);
    return engine.calculateResponderGrade(s);
  }

  // Assessor override stands even on an otherwise fit-for-duty profile
  {
    const g = run((s) => {
      s.fitnessDecision.overallFitness = 'fit-with-restrictions';
    });
    assert.equal(g.overallFitness, 'fit-with-restrictions');
    assert.equal(g.provisional.fitness, false);
  }

  // Exercise all uncovered safety flags + critical/high/moderate derivations
  {
    const g = run((s) => {
      s.clinicalSkills.basicLifeSupport = 'not-competent';
      s.clinicalSkills.patientAssessment = 'not-competent';
      s.equipmentVehicle.defibrillatorCompetency = 'not-competent';
      s.psychologicalReadiness.ptsdScreening = 'yes';
      s.psychologicalReadiness.ptsdScreeningResult = 'positive';
      s.physicalFitness.patientCarryAbility = 'no';
      s.occupationalHealth.visionTest = 'fail';
      s.occupationalHealth.immunisationStatus = 'incomplete';
      s.communicationSkills.safeguardingAwareness = 'not-competent';
    });
    assert.equal(g.overallFitness, 'permanently-unfit');
    assert.equal(g.overallRisk, 'critical');
    for (const id of [
      'FLAG-BLS-001',
      'FLAG-PA-001',
      'FLAG-DEFIB-001',
      'FLAG-PTSD-001',
      'FLAG-CARRY-001',
      'FLAG-VISION-001',
      'FLAG-IMMUN-001',
      'FLAG-SAFEGUARD-001'
    ]) {
      assert.ok(
        g.additionalFlags.some((f) => f.id === id),
        `expected ${id}`
      );
    }
  }

  // Optional VO2 max (<35 triggers PF-005, blank still fit-for-duty)
  {
    const g = run((s) => {
      s.physicalFitness.vo2Max = 34;
    });
    assert.equal(g.overallFitness, 'fit-with-restrictions');
    assert.ok(g.firedRules.some((r) => r.id === 'PF-005'));
  }
  {
    const g = run((s) => {
      s.physicalFitness.vo2Max = null;
    });
    assert.equal(g.overallFitness, 'fit-for-duty');
    assert.equal(g.overallRisk, 'low');
  }

  // Conditional omissions: ptsdScreening = 'yes' without result, criticalIncidentExposure = 'yes' without debriefed
  {
    const g = run((s) => {
      s.psychologicalReadiness.ptsdScreening = 'yes';
      s.psychologicalReadiness.ptsdScreeningResult = '';
    });
    assert.equal(g.overallFitness, '');
    assert.equal(g.overallRisk, '');
    assert.ok(g.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
  {
    const g = run((s) => {
      s.psychologicalReadiness.criticalIncidentExposure = 'yes';
      s.psychologicalReadiness.criticalIncidentDebriefed = '';
    });
    assert.equal(g.overallFitness, '');
    assert.equal(g.overallRisk, '');
    assert.ok(g.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
