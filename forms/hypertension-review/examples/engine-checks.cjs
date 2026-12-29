'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'controlled');
  const review = (clinic, home, ageBand = state.identification.ageBand) => engine.review({
    ...structuredClone(state),
    identification: { ...state.identification, ageBand },
    clinicBp: { ...state.clinicBp, ...clinic },
    homeBp: { ...state.homeBp, ...home }
  });

  for (const field of ['homeSystolic', 'homeDiastolic', 'clinicSystolic', 'clinicDiastolic']) {
    const home = field.startsWith('home');
    const clear = { [field]: null };
    const { controlStatus } = home ? review({}, clear) : review(clear, {});
    assert.equal(controlStatus.controlClass, 'controlled', field);
    assert.equal(controlStatus.primarySource, home ? 'clinic' : 'home', field);
  }

  for (const clinic of [{ clinicSystolic: 180 }, { clinicDiastolic: 120 }]) {
    const { controlStatus, flags } = review(clinic, {});
    assert.equal(controlStatus.controlClass, 'severe-uncontrolled');
    assert.equal(controlStatus.primarySource, 'clinic');
    assert.ok(flags.some((f) => f.id === 'F-SEVERE-HYPERTENSION-001'));
  }
  for (const home of [
    { homeSystolic: 135, homeDiastolic: null },
    { homeSystolic: null, homeDiastolic: 85 }
  ]) {
    const { controlStatus } = review({}, home);
    assert.equal(controlStatus.controlClass, 'uncontrolled');
    assert.equal(controlStatus.primarySource, 'home');
  }

  const partial = { homeSystolic: 135, homeDiastolic: null };
  assert.equal(review({}, partial, '').controlStatus.controlClass, '');
  assert.equal(review({}, partial, '>=80').controlStatus.controlClass, 'controlled');
  assert.equal(review({ clinicSystolic: 150 }, partial, '').controlStatus.controlClass, 'uncontrolled');
  assert.equal(review({}, { ...partial, homeSystolic: 145 }, '').controlStatus.controlClass, 'uncontrolled');
  const noClinic = { clinicSystolic: null, clinicDiastolic: null };
  for (const blank of [null, undefined, '', NaN, Infinity]) {
    const single = review(noClinic, { homeDiastolic: blank });
    assert.equal(single.controlStatus.controlClass, '');
    assert.equal(single.controlStatus.primarySource, 'home');
    const split = review({ clinicSystolic: blank }, { homeDiastolic: null });
    assert.equal(split.controlStatus.controlClass, '');
    assert.ok(split.flags.some((f) => f.id === 'F-INCOMPLETE-001'));
    assert.ok(!split.flags.some((f) => f.id === 'F-SEVERE-HYPERTENSION-001'));
  }

  const concerns = structuredClone(state);
  concerns.bloods.hba1c = null;
  concerns.cardiovascularRisk.qriskPercent = 10;
  concerns.cardiovascularRisk.statinTherapy = 'no';
  concerns.medication.adherence = 'poor';
  concerns.clinicBp.posturalDrop = 'yes';
  concerns.bloods.serumCreatinine = null;
  concerns.bloods.egfr = null;
  concerns.cardiovascularRisk.smokingStatus = '';
  concerns.lifestyle.bmi = null;
  concerns.lifestyle.lifestyleAdvice = 'Discussed activity';
  const { flags, componentStatuses } = engine.review(concerns);
  for (const name of ['renal-bloods', 'lifestyle']) {
    assert.ok(componentStatuses.find((c) => c.component === name).documented, name);
  }
  for (const issue of ['MISSING-BLOODS', 'HIGH-CV-RISK-UNTREATED', 'ADHERENCE-CONCERN', 'POSTURAL-DROP']) {
    assert.ok(flags.some((f) => f.id === 'F-' + issue + '-001' && f.priority === 'medium'), issue);
  }
};
