'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Recent contact marked yes with all three last-contact dates empty -> fires rule.
  {
    const d = structuredClone(personas[0].state);
    d.recentContact.hadRecentContact = 'yes';
    d.recentContact.doctorLastDate = '';
    d.recentContact.consultantLastDate = '';
    d.recentContact.communityPsychiatricNurseLastDate = '';
    const r = engine.validateM1(d);
    assert.ok(r.firedRules.some((rule) => rule.id === 'M1-Q3-002'));
  }

  // Bipolar affective disorder alone (without personality disorder) -> FLAG-MH-MED-001.
  {
    const d = structuredClone(personas[0].state);
    d.diagnosisConfirmation.hasMentalHealthDiagnosis = 'yes';
    d.mentalHealthConditions.bipolarAffectiveDisorder = 'yes';
    d.mentalHealthConditions.personalityDisorder = 'no';
    const r = engine.validateM1(d);
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-MH-MED-001'));
  }

  // Personality disorder alone (without bipolar affective disorder) -> FLAG-MH-MED-002.
  {
    const d = structuredClone(personas[0].state);
    d.diagnosisConfirmation.hasMentalHealthDiagnosis = 'yes';
    d.mentalHealthConditions.bipolarAffectiveDisorder = 'no';
    d.mentalHealthConditions.personalityDisorder = 'yes';
    const r = engine.validateM1(d);
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-MH-MED-002'));
  }
};
