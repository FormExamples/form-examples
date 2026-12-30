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

  // Registry lookup helpers.
  if (typeof engine.findCriterion === 'function') {
    assert.ok(engine.findCriterion('LING-FLU'));
    assert.equal(engine.findCriterion('NON-EXISTENT'), null);
  }
  if (typeof engine.linguisticCriteria === 'function') {
    assert.equal(engine.linguisticCriteria().length, 4);
  }
  if (typeof engine.clinicalCriteria === 'function') {
    assert.equal(engine.clinicalCriteria().length, 5);
  }

  // Grade E (< 100) + examiner notes on all three areas.
  {
    const s = clone((d) => {
      d.linguisticRolePlay1 = { fluency: 0, grammar: 0, pronunciation: 0, clinicalAppropriateness: 0 };
      d.linguisticRolePlay2 = { fluency: 0, grammar: 0, pronunciation: 0, clinicalAppropriateness: 0 };
      d.clinicalIndicators = {
        relationshipBuilding: 0,
        understandingPatientPerspective: 0,
        providingStructure: 0,
        informationGathering: 0,
        informationGiving: 0,
        examinerNotes: 'Clinical notes recorded'
      };
      d.rolePlay1.examinerNotes = 'Role-play 1 notes';
      d.rolePlay2.examinerNotes = 'Role-play 2 notes';
    });
    const g = engine.gradeOET(s);
    assert.equal(g.grade, 'E');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-GRADE-001'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-RP1'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-RP2'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-CLIN'));

    if (typeof engine.gradeAssessment === 'function') {
      const full = engine.gradeAssessment(s);
      assert.equal(full.grade, 'E');
      assert.ok(full.additionalFlags.some((f) => f.id === 'FLAG-NOTES-RP1'));
    }
  }

  // Grade C+ (300..340): raw = 25 -> round(25/39*500) = 321.
  {
    const s = clone((d) => {
      d.linguisticRolePlay1 = { fluency: 4, grammar: 4, pronunciation: 4, clinicalAppropriateness: 4 };
      d.linguisticRolePlay2 = { fluency: 4, grammar: 4, pronunciation: 4, clinicalAppropriateness: 4 };
      d.clinicalIndicators = {
        relationshipBuilding: 2,
        understandingPatientPerspective: 2,
        providingStructure: 2,
        informationGathering: 2,
        informationGiving: 1,
        examinerNotes: ''
      };
    });
    const g = engine.gradeOET(s);
    assert.equal(g.grade, 'C+');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-GRADE-003'));
  }

  // Grade B/A with single low linguistic criterion (<= 3) and role-play variability (>= 2 diff).
  {
    const s = clone((d) => {
      d.linguisticRolePlay1 = { fluency: 4, grammar: 6, pronunciation: 6, clinicalAppropriateness: 6 };
      d.linguisticRolePlay2 = { fluency: 2, grammar: 6, pronunciation: 6, clinicalAppropriateness: 6 };
      d.clinicalIndicators = {
        relationshipBuilding: 3,
        understandingPatientPerspective: 3,
        providingStructure: 3,
        informationGathering: 3,
        informationGiving: 3,
        examinerNotes: ''
      };
    });
    const g = engine.gradeOET(s);
    assert.equal(g.grade, 'A');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id.startsWith('FLAG-LING-LOW-')));
    assert.ok(flags.some((f) => f.id.startsWith('FLAG-RP-DIFF-')));
  }
};
