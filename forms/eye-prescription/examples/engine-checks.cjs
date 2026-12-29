'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: simple } = personas.find((p) => p.name.startsWith('Simple'));

  function run(mut) {
    const s = structuredClone(simple);
    mut(s);
    return engine.classify(s);
  }

  // Hyperopia bands (low, moderate, high) + right/left high-hyperopia flags
  {
    const g = run((s) => {
      s.rightEye.sphereDiopters = 1.25;
      s.leftEye.sphereDiopters = 1.5;
      s.examination.priorSphereRight = 1.0;
      s.examination.priorSphereLeft = 1.0;
    });
    assert.equal(g.rightEyeSphereClass, 'low-hyperopia');
    assert.equal(g.leftEyeSphereClass, 'low-hyperopia');
    assert.equal(g.complexity, 'simple');
  }
  {
    const g = run((s) => {
      s.rightEye.sphereDiopters = 3.5;
      s.leftEye.sphereDiopters = 3.0;
      s.examination.priorSphereRight = 3.0;
      s.examination.priorSphereLeft = 3.0;
    });
    assert.equal(g.rightEyeSphereClass, 'moderate-hyperopia');
    assert.equal(g.complexity, 'moderate');
  }
  {
    const g = run((s) => {
      s.rightEye.sphereDiopters = 5.5;
      s.leftEye.sphereDiopters = 5.25;
      s.examination.priorSphereRight = 5.0;
      s.examination.priorSphereLeft = 5.0;
    });
    assert.equal(g.rightEyeSphereClass, 'high-hyperopia');
    assert.equal(g.leftEyeSphereClass, 'high-hyperopia');
    assert.equal(g.complexity, 'complex');
    const hh = g.additionalFlags.filter((f) => f.category === 'high-hyperopia');
    assert.equal(hh.length, 2);
  }

  // Left high myopia, left high astigmatism, left significant change, advanced presbyopia
  {
    const g = run((s) => {
      s.rightEye.sphereDiopters = -5.0;
      s.leftEye.sphereDiopters = -6.5;
      s.leftEye.cylinderDiopters = -2.75;
      s.leftEye.axisDegrees = 90;
      s.rightEye.additionDiopters = 2.75;
      s.examination.priorSphereLeft = -4.5;
    });
    assert.equal(g.leftEyeSphereClass, 'high-myopia');
    assert.equal(g.leftEyeCylinderClass, 'high-astigmatism');
    assert.equal(g.presbyopiaClass, 'advanced-presbyopia');
    assert.equal(g.complexity, 'complex');
    assert.ok(g.additionalFlags.some((f) => f.category === 'high-myopia' && f.eye === 'left'));
    assert.ok(
      g.additionalFlags.some((f) => f.category === 'high-astigmatism' && f.eye === 'left')
    );
    assert.ok(
      g.additionalFlags.some(
        (f) => f.category === 'significant-change-from-prior' && f.eye === 'left'
      )
    );
  }

  // Paediatric patient (<16 years on issue date)
  {
    const g = run((s) => {
      s.patient.birthDate = '2016-05-14';
      s.examination.issueDate = '2026-08-20';
      s.examination.expiryDate = '2027-08-20';
    });
    assert.ok(g.additionalFlags.some((f) => f.category === 'paediatric'));
  }

  // Missing axis when cylinder != 0, missing birthDate / issueDate / expiryDate
  for (const [label, mut] of [
    ['right axis', (s) => { s.rightEye.axisDegrees = null; }],
    ['left axis', (s) => { s.leftEye.axisDegrees = null; }],
    ['birthDate', (s) => { s.patient.birthDate = ''; }],
    ['issueDate', (s) => { s.examination.issueDate = ''; }],
    ['expiryDate', (s) => { s.examination.expiryDate = ''; }]
  ]) {
    const g = run(mut);
    assert.equal(g.complexity, '', `withholds simple when ${label} missing`);
    assert.ok(g.additionalFlags.some((f) => f.category === 'other'));
  }

  // suggestExpiry helper when exported on the engine module (HTML rules.js)
  if (typeof engine.suggestExpiry === 'function') {
    assert.equal(engine.suggestExpiry('1990-01-01', ''), '');
    assert.equal(engine.suggestExpiry('1990-01-01', '2026-05-18'), '2028-05-18');
    assert.equal(engine.suggestExpiry('2015-01-01', '2026-05-18'), '2027-05-18');
    assert.equal(engine.suggestExpiry('1940-01-01', '2026-05-18'), '2027-05-18');
  }
};
