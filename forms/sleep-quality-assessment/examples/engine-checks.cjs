'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const s = structuredClone(base.state);
  s.sleepDuration.actualSleepHours = 3.5;
  s.sleepMedicationUse.prescriptionSleepMeds = 'yes';
  s.sleepMedicationUse.otcSleepAids = 'yes';
  s.medicalLifestyle.shiftWork = 'yes';
  s.medicalLifestyle.caffeineIntake = 'high-5-plus';
  s.medicalLifestyle.alcoholUse = 'heavy';
  s.medicalLifestyle.screenTimeBeforeBed = 'more-than-60-min';

  const g = engine.calculatePSQI(s);
  assert.ok(g && typeof g.psqiScore === 'number');

  const flags = engine.detectAdditionalFlags(s);
  const ids = new Set(flags.map((f) => f.id));
  for (const id of [
    'FLAG-INSOMNIA-002',
    'FLAG-MEDS-001',
    'FLAG-SHIFT-001',
    'FLAG-SUBSTANCE-001',
    'FLAG-SUBSTANCE-002',
    'FLAG-HYGIENE-001'
  ]) {
    assert.ok(ids.has(id), `expected flag ${id}`);
  }
};
