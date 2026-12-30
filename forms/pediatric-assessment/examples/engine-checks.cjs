'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

module.exports = function check(engine) {
  const healthy = personas[0].state;
  const screen = engine.calculateDevelopmentalScreen(healthy);
  assert.equal(screen.overallResult, 'normal');

  // Exercise the Svelte wrapper entry point when exported.
  if (typeof engine.calculatePediatricGrade === 'function') {
    const full = engine.calculatePediatricGrade(healthy);
    assert.equal(full.overallResult, 'normal');
    assert.equal(full.additionalFlags.length, 0);
  }
};
