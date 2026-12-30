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
  const fit = personas[0].state;

  // Wheelchair assistance raises F-MOBILITY-WHEELCHAIR (low priority) without changing band.
  {
    const d = clone(fit);
    d.wheelchairType = 'wchr';
    const r = engine.evaluateFitness(d);
    assert.equal(r.band, 'fit');
    assert.ok(r.safetyFlags.some((f) => f.id === 'F-MOBILITY-WHEELCHAIR'));
  }

  // HTML engine helpers (emptyMedif, isAnswered, answeredCount) when exported.
  if (typeof engine.emptyMedif === 'function') {
    const blank = engine.emptyMedif();
    assert.equal(blank.restingSpo2Percent, null);
    assert.equal(blank.outboundDate, null);
    assert.equal(blank.passengerName, '');
    assert.equal(engine.answeredCount(blank), 0);
    assert.ok(engine.answeredCount(fit) > 20);
    assert.equal(engine.isAnswered('restingSpo2Percent', 98), true);
    assert.equal(engine.isAnswered('restingSpo2Percent', null), false);
    assert.equal(engine.isAnswered('passengerName', 'Elliot'), true);
    assert.equal(engine.isAnswered('passengerName', ''), false);
  }
};
