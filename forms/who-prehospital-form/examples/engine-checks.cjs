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

  // No airway/breathing/IV interventions + GCS < 8, AVPU=P, stridor, cyanosis, SpO2 91 (<92, >=90),
  // respiratory distress, SBP 80 (<90), temp 39.5, hypoglycaemia flag (no glucose number),
  // convulsions, threatened limb, snake bite, poisoning, circulation notes rule branch.
  {
    const s = clone((d) => {
      for (const sec of ['airway', 'breathing', 'circulation']) {
        for (const k of Object.keys(d[sec])) {
          if (typeof d[sec][k] === 'boolean') d[sec][k] = false;
          else if (typeof d[sec][k] === 'number') d[sec][k] = null;
          else if (typeof d[sec][k] === 'string') d[sec][k] = '';
        }
      }
      d.circulation.notes = 'Pulses weak bilaterally';
      d.disability.avpu = 'P';
      d.disability.gcsEye = 1;
      d.disability.gcsVerbal = 2;
      d.disability.gcsMotor = 3;
      d.disability.glucoseMmol = null;
      d.disability.glucoseMgDl = null;
      if ('glucose' in d.disability) d.disability.glucose = null;
      if ('bloodGlucose' in d.chiefComplaintAndVitals.initialVitals) {
        d.chiefComplaintAndVitals.initialVitals.bloodGlucose = null;
      }

      d.chiefComplaintAndVitals.initialVitals.spo2 = 91;
      d.chiefComplaintAndVitals.initialVitals.bp = '80/50';
      d.chiefComplaintAndVitals.initialVitals.tempC = 39.5;

      d.highRiskSigns.stridor = true;
      d.highRiskSigns.cyanosis = true;
      d.highRiskSigns.respiratoryDistress = true;
      d.highRiskSigns.hypoglycaemia = true;
      d.highRiskSigns.acuteConvulsions = true;
      d.highRiskSigns.threatenedLimb = true;
      d.highRiskSigns.snakeBite = true;
      d.highRiskSigns.poisoningIngestionChemicalExposure = true;
    });

    const v = engine.validatePrehospital(s);
    assert.ok(v);

    const flags = engine.detectFlaggedIssues(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-AVPU-P',
      'FLAG-GCS-AIRWAY',
      'FLAG-STRIDOR',
      'FLAG-CYANOSIS',
      'FLAG-SPO2-NOINTV',
      'FLAG-RESP-DISTRESS',
      'FLAG-HYPO-NOIV',
      'FLAG-VIT-TEMP',
      'FLAG-HYPO-FLAG',
      'FLAG-CONVULSIONS',
      'FLAG-THREATENED-LIMB',
      'FLAG-SNAKE-BITE',
      'FLAG-POISONING'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradePrehospital === 'function') {
      const gr = engine.gradePrehospital(s);
      assert.ok(gr && Array.isArray(gr.flags) && gr.flags.length >= 13);
    }
  }

  // Secondary branches: GCS < 8 WITH airway intervention -> FLAG-GCS-LOW;
  // SBP < 90 WITH IV access -> FLAG-VIT-SBP-LOW.
  {
    const s = clone((d) => {
      d.disability.gcsEye = 1;
      d.disability.gcsVerbal = 2;
      d.disability.gcsMotor = 3;
      d.airway.interventionOpa = true;
      d.chiefComplaintAndVitals.initialVitals.bp = '82/50';
      d.circulation.accessIvSite = 'Left ACF 18G';
    });
    const flags = engine.detectFlaggedIssues(s);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-GCS-LOW'));
    assert.ok(ids.has('FLAG-VIT-SBP-LOW'));
  }
};
