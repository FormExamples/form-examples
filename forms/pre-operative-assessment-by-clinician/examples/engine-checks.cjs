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

  // Trigger all clinical safety flags + GLP-1/frailty intersection flags.
  {
    const d = clone(low);
    d.airway.previousAnaestheticIssues = 'yes';
    d.airway.priorDifficultIntubation = 'yes';
    d.cardiovascular.echoEfPercent = 32;
    d.vitals.spo2Percent = 88;
    d.vitals.onRoomAir = 'yes';
    d.haematology.inr = 2.1;
    d.haematology.onAnticoagulant = 'no';
    d.haematology.hbGL = 74;
    d.haematology.groupAndSave = 'none';
    d.endocrine.hba1cMmolMol = 82;
    d.endocrine.diabetesOnInsulin = 'yes';
    d.renalHepatic.egfrMlMin173m2 = 24;
    d.renalHepatic.bilirubinUmolL = 62;
    d.functionalCapacity.clinicalFrailtyScale = 7;
    d.functionalCapacity.malnutritionRisk = 'high';
    d.functionalCapacity.miniCogPerformed = 'no';
    d.respiratory.covidHistory = 'recent';
    d.respiratory.daysSinceCovid = 14;
    d.gastrointestinal.fastingConfirmed = 'no';
    d.surgery.urgency = 'elective';
    d.surgery.anticipatedBloodLossMl = 800;
    d.neurological.capacityConcern = 'yes';
    d.allergies = [{ category: 'latex', allergen: 'Latex', reactionSeverity: 'severe' }];
    d.glp1Management.onGlp1ReceptorAgonist = 'yes';
    d.glp1Management.glp1GiSymptoms = 'yes';
    d.glp1Management.glp1HeldPerGuideline = 'yes';

    const r = engine.calculateASA(d);
    assert.equal(r.compositeRisk, 'critical');
    const flagIds = r.additionalFlags.map((f) => f.flagId);
    for (const expected of [
      'F-PREVIOUS-ANAESTHETIC-ISSUE', 'F-DIFFICULT-AIRWAY-HISTORY',
      'F-SEVERE-CARDIAC', 'F-SEVERE-RESPIRATORY', 'F-COAGULOPATHY',
      'F-SEVERE-ANAEMIA', 'F-UNCONTROLLED-DIABETES', 'F-SEVERE-RENAL',
      'F-SEVERE-HEPATIC', 'F-SEVERE-FRAILTY', 'F-RECENT-COVID',
      'F-FASTING-VIOLATION', 'F-MISSING-CROSSMATCH', 'F-CAPACITY',
      'F-LATEX', 'F-MALNUTRITION', 'F-GLP1-ASPIRATION-RISK',
      'F-COGNITIVE-ASSESSMENT-INDICATED', 'F-SARCOPENIA-RISK',
      'F-DEHYDRATION-AKI-RISK', 'F-REBOUND-GLYCAEMIC-RISK'
    ]) {
      assert.ok(flagIds.includes(expected), `missing ${expected}`);
    }
  }

  // Unrecorded onRoomAir, null daysSinceCovid, and unheld GLP-1 without GI symptoms.
  {
    const d = clone(low);
    d.vitals.spo2Percent = 90;
    d.vitals.onRoomAir = '';
    d.respiratory.covidHistory = 'recent';
    d.respiratory.daysSinceCovid = null;
    d.glp1Management.onGlp1ReceptorAgonist = 'yes';
    d.glp1Management.glp1GiSymptoms = 'no';
    d.glp1Management.glp1HeldPerGuideline = 'no';
    d.glp1Management.glp1ExtendedClearFluidsConfirmed = 'no';
    const r = engine.calculateASA(d);
    const flagIds = r.additionalFlags.map((f) => f.flagId);
    assert.ok(flagIds.includes('F-SEVERE-RESPIRATORY'));
    assert.ok(flagIds.includes('F-RECENT-COVID'));
    assert.ok(flagIds.includes('F-GLP1-ASPIRATION-RISK'));
  }

  // Exercise resultText helper when exported.
  if (typeof engine.resultText === 'function') {
    assert.equal(engine.resultText('', false), 'Incomplete');
    assert.equal(engine.resultText(null, false), 'Incomplete');
    assert.equal(engine.resultText('II', true), 'At least II');
    assert.equal(engine.resultText('I', false), 'I');
  }
};
