'use strict';

const assert = require('node:assert/strict');

// Compare the complete flag set, including priority and multiplicity.
// Each case changes only the named sections of a fresh, unflagged persona.
module.exports = function flagCases(detect, base) {
  function check(changes, ...expected) {
    const state = structuredClone(base);
    for (const [section, fields] of Object.entries(changes)) Object.assign(state[section], fields);
    const actual = detect(state).map(({ id, priority }) => priority + ':' + id);
    assert.deepEqual(actual.sort(), expected.map((s) => s.replace(':', ':FLAG-')).sort(), JSON.stringify(changes));
  }
  check({});
  return check;
};
