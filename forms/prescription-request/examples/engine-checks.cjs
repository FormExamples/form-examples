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

  // Unanswered emergency status and substitution preferences elevate to urgent and raise FLAG-INCOMPLETE-001.
  {
    const d = clone(routine);
    d.requestType.isEmergency = '';
    d.substitutionOptions.allowBrandSubstitution = '';
    d.substitutionOptions.allowGenericSubstitution = '';
    d.substitutionOptions.allowDosageAdjustment = '';
    const r = engine.calculatePriorityLevel(d);
    assert.equal(r.priorityLevel, 'urgent');
    const ruleIds = r.firedRules.map((x) => x.id);
    for (const id of ['RX-CMP-005', 'RX-CMP-006', 'RX-CMP-007', 'RX-CMP-008']) {
      assert.ok(ruleIds.includes(id), `missing ${id}`);
    }
    const flags = engine.detectAdditionalFlags(d);
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }

  // Emergency priority is preserved even when substitution preferences are unanswered.
  {
    const d = clone(routine);
    d.requestType.isEmergency = 'yes';
    d.substitutionOptions.allowBrandSubstitution = '';
    const r = engine.calculatePriorityLevel(d);
    assert.equal(r.priorityLevel, 'emergency');
  }
};
