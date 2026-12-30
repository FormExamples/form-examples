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

  // Exercise asaGradeText across incomplete, provisional, and final grades.
  assert.equal(engine.asaGradeText(null, false), 'Incomplete');
  assert.equal(engine.asaGradeText(2, true), 'At least ASA 2');
  assert.equal(engine.asaGradeText(2, false), 'ASA 2');

  // Confirmed pregnancy, family VTE history (without personal), dementia, sickle cell disease.
  {
    const s = clone((d) => {
      d.pregnancy.possiblyPregnant = 'yes';
      d.pregnancy.pregnancyConfirmed = 'yes';
      d.pregnancy.gestationWeeks = 14;
      d.haematological.personalVteHistory = 'no';
      d.haematological.familyVteHistory = 'yes';
      d.cognitiveMentalHealth.dementiaDiagnosis = 'yes';
      d.haematological.sickleCellDisease = 'yes';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-PREG-001' && f.message.includes('Confirmed pregnancy')));
    assert.ok(flags.some((f) => f.id === 'FLAG-VTE-002'));
    assert.ok(flags.some((f) => f.id === 'FLAG-COGNITIVE-001'));
    assert.ok(flags.some((f) => f.id === 'FLAG-SICKLE-001'));
  }

  // Possible (unconfirmed) pregnancy.
  {
    const s = clone((d) => {
      d.pregnancy.possiblyPregnant = 'yes';
      d.pregnancy.pregnancyConfirmed = 'no';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-PREG-001' && f.message.includes('Possible pregnancy')));
  }
};
