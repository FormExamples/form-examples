'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise createDefaultAssessment (HTML data-model.js) and draft (<5 answered items) path.
  if (typeof engine.createDefaultAssessment === 'function') {
    const empty = engine.createDefaultAssessment();
    const gDraft = engine.calculateVaccinationStatus(empty);
    assert.equal(gDraft.level, 'draft');
    assert.equal(gDraft.score, 0);
  } else {
    const s = structuredClone(base.state);
    for (const sec of ['childhoodVaccinations', 'adultVaccinations', 'travelVaccinations', 'occupationalVaccinations', 'consentInformation']) {
      for (const k of Object.keys(s[sec])) {
        if (typeof s[sec][k] === 'number') s[sec][k] = null;
      }
    }
    const gDraft = engine.calculateVaccinationStatus(s);
    assert.equal(gDraft.level, 'draft');
  }

  // Anaphylaxis alone (not pregnant, not immunocompromised) -> contraindicated via second branch.
  // Also immediateReaction === 'yes' -> FLAG-VAX-004.
  {
    const s = structuredClone(base.state);
    s.contraindicationsAllergies.previousAnaphylaxis = 'yes';
    s.contraindicationsAllergies.pregnant = 'no';
    s.immunizationHistory.immunocompromised = 'no';
    s.clinicalReview.immediateReaction = 'yes';
    const g = engine.calculateVaccinationStatus(s);
    assert.equal(g.level, 'contraindicated');
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-VAX-004'));
  }

  // Low composite score (<40) with >=5 answered items and no anaphylaxis -> overdue.
  {
    const s = structuredClone(base.state);
    s.contraindicationsAllergies.previousAnaphylaxis = 'no';
    for (const sec of ['childhoodVaccinations', 'adultVaccinations', 'travelVaccinations', 'occupationalVaccinations', 'consentInformation']) {
      for (const k of Object.keys(s[sec])) {
        if (typeof s[sec][k] === 'number') s[sec][k] = 0;
      }
    }
    const g = engine.calculateVaccinationStatus(s);
    assert.equal(g.level, 'overdue');
  }
};
