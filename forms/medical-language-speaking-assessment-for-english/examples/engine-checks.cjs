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

  // Registry helpers.
  if (typeof engine.linguisticCriteria === 'function') {
    assert.equal(engine.linguisticCriteria().length, 4);
  }
  if (typeof engine.clinicalCriteria === 'function') {
    assert.equal(engine.clinicalCriteria().length, 5);
  }

  // Grade C+ (300..349) near Grade B boundary (330..359) + intelligibility 3 + examiner notes.
  {
    const s = clone((d) => {
      d.linguisticRolePlay1 = {
        intelligibility: 3,
        fluency: 4,
        appropriatenessOfLanguage: 5,
        resourcesOfGrammarAndExpression: 5
      };
      d.linguisticRolePlay2 = {
        intelligibility: 3,
        fluency: 4,
        appropriatenessOfLanguage: 5,
        resourcesOfGrammarAndExpression: 5
      };
      d.clinicalIndicators = {
        relationshipBuilding: 2,
        understandingPatientPerspective: 2,
        providingStructure: 2,
        informationGathering: 2,
        informationGiving: 2,
        examinerNotes: 'Clinical notes'
      };
      d.rolePlay1.examinerNotes = 'RP1 notes';
      d.rolePlay2.examinerNotes = 'RP2 notes';
    });
    // raw = 17 + 10 = 27 -> round(27/39*500) = 346 (C+, >= 330 && < 360).
    const g = engine.gradeOET(s);
    assert.equal(g.grade, 'C+');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-GRADE-003'));
    assert.ok(flags.some((f) => f.id === 'FLAG-GRADE-004'));
    assert.ok(flags.some((f) => f.id === 'FLAG-LING-INT-002'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-RP1'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-RP2'));
    assert.ok(flags.some((f) => f.id === 'FLAG-NOTES-CLIN'));
  }

  // Grade A/B with a single low linguistic criterion (<= 3) and role-play variability (>= 2 diff).
  {
    const s = clone((d) => {
      d.linguisticRolePlay1 = {
        intelligibility: 6,
        fluency: 4,
        appropriatenessOfLanguage: 6,
        resourcesOfGrammarAndExpression: 6
      };
      d.linguisticRolePlay2 = {
        intelligibility: 6,
        fluency: 2,
        appropriatenessOfLanguage: 6,
        resourcesOfGrammarAndExpression: 6
      };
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
