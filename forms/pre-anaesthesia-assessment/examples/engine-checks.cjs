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
  const low = personas[0].state;

  // Trigger every remaining safety flag and ASA III/IV stroke rules.
  {
    const d = clone(low);
    d.previousAnaesthesiaChecklist.malignantHyperpyrexia = true;
    d.airway.previousAnaestheticIssues = 'yes';
    d.airway.priorDifficultIntubation = 'yes';
    d.cardiovascular.echoEfPercent = 32;
    d.cardiovascular.historyStrokeTia = 'yes';
    d.neurological.recentStrokeTia = 'yes';
    d.neurological.daysSinceStrokeTia = 120;
    d.vitals.spo2Percent = 88;
    d.vitals.onRoomAir = 'yes';
    d.haematology.inr = 2.1;
    d.haematology.onAnticoagulant = 'no';
    d.haematology.hbGL = 74;
    d.haematology.groupAndSave = 'none';
    d.endocrine.hba1cMmolMol = 82;
    d.renalHepatic.egfrMlMin173m2 = 24;
    d.renalHepatic.bilirubinUmolL = 62;
    d.functionalCapacity.clinicalFrailtyScale = 7;
    d.functionalCapacity.malnutritionRisk = 'high';
    d.respiratory.covidHistory = 'recent';
    d.respiratory.daysSinceCovid = 14;
    d.gastrointestinal.fastingConfirmed = 'no';
    d.surgery.urgency = 'elective';
    d.surgery.anticipatedBloodLossMl = 800;
    d.neurological.capacityConcern = 'yes';
    d.allergies = [{ category: 'latex', allergen: 'Latex', reactionSeverity: 'severe' }];

    const r = engine.calculateASA(d);
    assert.equal(r.compositeRisk, 'critical');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-ASA-III-04'));
    const flagIds = r.additionalFlags.map((f) => f.flagId);
    for (const expected of [
      'F-MALIGNANT-HYPERTHERMIA', 'F-PREVIOUS-ANAESTHETIC-ISSUE',
      'F-DIFFICULT-AIRWAY-HISTORY', 'F-SEVERE-CARDIAC', 'F-SEVERE-RESPIRATORY',
      'F-COAGULOPATHY', 'F-SEVERE-ANAEMIA', 'F-UNCONTROLLED-DIABETES',
      'F-SEVERE-RENAL', 'F-SEVERE-HEPATIC', 'F-SEVERE-FRAILTY',
      'F-RECENT-COVID', 'F-FASTING-VIOLATION', 'F-MISSING-CROSSMATCH',
      'F-CAPACITY', 'F-LATEX', 'F-MALNUTRITION'
    ]) {
      assert.ok(flagIds.includes(expected), `missing ${expected}`);
    }
  }

  // Recent stroke with unrecorded day count (R-ASA-IV-02), SpO2 with unrecorded onRoomAir, recent COVID with null days.
  {
    const d = clone(low);
    d.neurological.recentStrokeTia = 'yes';
    d.neurological.daysSinceStrokeTia = null;
    d.vitals.spo2Percent = 90;
    d.vitals.onRoomAir = '';
    d.respiratory.covidHistory = 'recent';
    d.respiratory.daysSinceCovid = null;
    const r = engine.calculateASA(d);
    assert.ok(r.firedRules.some((x) => x.ruleId === 'R-ASA-IV-02'));
    assert.ok(r.additionalFlags.some((f) => f.flagId === 'F-SEVERE-RESPIRATORY'));
    assert.ok(r.additionalFlags.some((f) => f.flagId === 'F-RECENT-COVID'));
  }

  // Exercise resultText helper when exported.
  if (typeof engine.resultText === 'function') {
    assert.equal(engine.resultText('', false), 'Incomplete');
    assert.equal(engine.resultText(null, false), 'Incomplete');
    assert.equal(engine.resultText('II', true), 'At least II');
    assert.equal(engine.resultText('I', false), 'I');
  }
};
