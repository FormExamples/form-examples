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

  const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  // Breastfeeding < 6 weeks postpartum -> BF6W rule and FLAG-BREASTFEEDING;
  // also exercise medical/cardiovascular flags.
  {
    const s = clone((d) => {
      d.reproductiveHistory.breastfeeding = 'yes';
      d.reproductiveHistory.lastDeliveryDate = daysAgo(20);
      d.medicalHistory.breastCancer = 'yes';
      d.medicalHistory.hiv = 'yes';
      d.medicalHistory.epilepsy = 'yes';
      d.medicalHistory.stiHistory = 'yes';
      d.medicalHistory.liverDisease = 'yes';
      d.cardiovascularRisk.bmi = 36;
    });
    const ev = engine.evaluateUKMEC(s);
    assert.ok(ev.firedRules.some((r) => r.id.startsWith('UKMEC-BF6W-')));
    const flags = engine.detectAdditionalFlags(s, ev.ukmecResults);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-BREASTFEEDING',
      'FLAG-BREAST-CANCER',
      'FLAG-HIV',
      'FLAG-EPILEPSY',
      'FLAG-STI',
      'FLAG-OBESITY',
      'FLAG-LIVER'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradeContraception === 'function') {
      const full = engine.gradeContraception(s);
      assert.equal(full.overallHighestCategory, ev.overallHighestCategory);
      assert.equal(full.additionalFlags.length, flags.length);
    }
  }

  // Breastfeeding 6 weeks to 6 months postpartum -> BF6M rule.
  {
    const s = clone((d) => {
      d.reproductiveHistory.breastfeeding = 'yes';
      d.reproductiveHistory.lastDeliveryDate = daysAgo(90);
    });
    const ev = engine.evaluateUKMEC(s);
    assert.ok(ev.firedRules.some((r) => r.id.startsWith('UKMEC-BF6M-')));
  }
};
