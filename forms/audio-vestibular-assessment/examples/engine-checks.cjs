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

  // HTML display/label helpers on audio-vestibular-rules.js when exported.
  if (typeof engine.hearingLossGradeClass === 'function') {
    assert.equal(engine.classifyHearingLossGrade(null), '');
    assert.equal(engine.classifyHearingLossGrade(90), 'profound');
    for (const g of ['normal', 'mild', 'moderate', 'moderately-severe', 'severe', 'profound', '']) {
      assert.equal(typeof engine.hearingLossGradeLabel(g), 'string');
      assert.equal(typeof engine.hearingLossGradeClass(g), 'string');
    }
    assert.equal(engine.bandDisplay('Moderate', false), 'Moderate');
    assert.equal(engine.bandDisplay('Moderate', true), 'At least: Moderate');
    for (const lvl of ['no-handicap', 'mild', 'moderate', 'severe', '']) {
      assert.equal(typeof engine.dhiHandicapLabel(lvl), 'string');
      assert.equal(typeof engine.dhiHandicapClass(lvl), 'string');
    }
  }

  // Red flags, profound hearing loss, poor speech recognition, tympanometry B/C, otoscopic, vestibular, falls >=2, tinnitus.
  {
    const s = clone((d) => {
      d.presentingSymptoms.hearingLoss = 'yes';
      d.presentingSymptoms.hearingLossOnset = 'sudden';
      d.presentingSymptoms.neurologicalSymptoms = 'yes';
      d.presentingSymptoms.vertigo = 'yes';
      d.presentingSymptoms.tinnitus = 'yes';
      d.presentingSymptoms.falls = 'yes';
      d.presentingSymptoms.fallsLastYearCount = 3;
      for (const f of ['hz500', 'hz1000', 'hz2000', 'hz4000']) {
        d.pureToneAudiometry.rightEar.airConduction[f] = 90;
        d.pureToneAudiometry.leftEar.airConduction[f] = 90;
      }
      d.speechAudiometry.rightWordRecognitionPercent = 40;
      d.tympanometryAcousticReflexes.rightTympanogram = 'B';
      d.tympanometryAcousticReflexes.leftTympanogram = 'C';
      d.otoscopicExamination.rightEar.tympanicMembrane = 'perforation';
      d.otoscopicExamination.leftEar.canalStatus = 'otorrhea';
      d.vestibularScreening.headImpulseTest = 'normal';
      d.vestibularScreening.nystagmus = 'horizontal';
      d.vestibularScreening.dixHallpike = 'positive-right';
      d.vestibularScreening.rombergTest = 'abnormal';
    });
    const r = engine.grade(s);
    assert.equal(r.hearingLossGrade, 'profound');
    const flags = engine.detectAdditionalFlags(s, r);
    for (const id of [
      'FLAG-RED-001',
      'FLAG-RED-002',
      'FLAG-RED-003',
      'FLAG-PTA-002',
      'FLAG-SPEECH-R-001',
      'FLAG-TYMP-R-001',
      'FLAG-TYMP-L-002',
      'FLAG-OTO-R-001',
      'FLAG-OTO-L-002',
      'FLAG-VEST-001',
      'FLAG-VEST-003',
      'FLAG-FALL-001',
      'FLAG-TINN-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Abnormal HIT, single fall (FLAG-FALL-002), and fluctuating Meniere triad (FLAG-MEN-001).
  {
    const s = clone((d) => {
      d.presentingSymptoms.hearingLossOnset = 'fluctuating';
      d.presentingSymptoms.vertigo = 'yes';
      d.presentingSymptoms.tinnitus = 'yes';
      d.presentingSymptoms.falls = 'yes';
      d.presentingSymptoms.fallsLastYearCount = 1;
      d.vestibularScreening.headImpulseTest = 'abnormal-right';
    });
    const r = engine.grade(s);
    const flags = engine.detectAdditionalFlags(s, r);
    for (const id of ['FLAG-VEST-002', 'FLAG-FALL-002', 'FLAG-MEN-001']) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }
};
