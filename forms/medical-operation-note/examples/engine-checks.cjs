'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

module.exports = function check(engine) {
  const routine = personas[0].state;

  // Massive transfusion by red cell unit count (>= 4) without MHP activation.
  {
    const d = clone(routine);
    d.safety.transfusionPrbcUnits = 4;
    d.safety.massiveHaemorrhageProtocolActivated = 'no';
    const r = engine.calculateOperationGrade(d);
    assert.equal(r.compositeRisk, 'high-risk');
    const rule = r.firedRules.find((x) => x.ruleId === 'R-TRANSFUSION-massive');
    assert.ok(rule && rule.description.includes('4 units of red cells'));
    assert.ok(r.additionalFlags.some((f) => f.flagId === 'F-MASSIVE-TRANSFUSION'));
  }

  // Intra-operative complication with no Clavien-Dindo grade recorded.
  {
    const d = clone(routine);
    d.safety.intraOpComplication = 'yes';
    d.safety.clavienDindoGrade = '';
    const r = engine.calculateOperationGrade(d);
    assert.equal(r.compositeRisk, 'complicated');
    assert.equal(r.provisional, true);
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-CD-ungraded'));
    assert.ok(r.additionalFlags.some((f) => f.flagId === 'F-INCOMPLETE'));
  }

  // Planned enhanced-care destination.
  {
    const d = clone(routine);
    d.postOp.preOpPlannedDestination = 'enhanced-care';
    d.postOp.recoveryDestination = 'enhanced-care';
    const r = engine.calculateOperationGrade(d);
    assert.equal(r.compositeRisk, 'complicated');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-PLANNED-ENHANCED-CARE'));
  }

  // Count discrepancy explained with written resolution vs unresolved mismatch.
  {
    const explained = clone(routine);
    explained.safety.swabCountFirst = 10;
    explained.safety.swabCountFinal = 9;
    explained.safety.swabCountAgreed = 'yes';
    explained.safety.countDiscrepancyResolution = 'Intra-op X-ray negative; swab accounted for in bin';
    const r1 = engine.calculateOperationGrade(explained);
    assert.equal(r1.compositeRisk, 'high-risk');
    assert.ok(r1.firedRules.some((x) => x.ruleId === 'R-COUNT-swab-explained'));

    const mismatch = clone(explained);
    mismatch.safety.countDiscrepancyResolution = '';
    const r2 = engine.calculateOperationGrade(mismatch);
    assert.equal(r2.compositeRisk, 'critical');
    assert.equal(r2.countsAgreed, 'no');
    assert.ok(r2.firedRules.some((x) => x.ruleId === 'R-COUNT-swab-mismatch'));
    assert.ok(r2.additionalFlags.some((f) => f.flagId === 'F-INCORRECT-COUNT'));
  }

  // Unspecified never event, implant registry pending, specimen labelling, equipment problem, and documentation gap.
  {
    const d = clone(routine);
    d.safety.neverEventFlagged = 'yes';
    d.safety.neverEventType = '';
    d.materials.meshUsed = 'yes';
    d.materials.registrySubmitted = '';
    d.drains.specimensSent = 'yes';
    d.drains.specimenLabel = '';
    d.safety.equipmentProblem = 'yes';
    d.operation.hospital = '';
    const r = engine.calculateOperationGrade(d);
    assert.equal(r.compositeRisk, 'critical');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-NE-unspecified'));
    const flagIds = r.additionalFlags.map((f) => f.flagId);
    assert.ok(flagIds.includes('F-NEVER-EVENT'));
    assert.ok(flagIds.includes('F-IMPLANT-REGISTRY-PENDING'));
    assert.ok(flagIds.includes('F-SPECIMEN-LABELLING'));
    assert.ok(flagIds.includes('F-EQUIPMENT-PROBLEM'));
    assert.ok(flagIds.includes('F-DOCUMENTATION-GAP'));
  }
};
