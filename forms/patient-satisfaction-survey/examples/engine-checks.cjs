'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Specific staff praise triggers FLAG-PRAISE-001.
  const s = structuredClone(base.state);
  s.commentsSuggestions.specificStaffPraise = 'Nurse Patel was exceptionally kind and helpful';
  const flags = engine.detectAdditionalFlags(s);
  assert.ok(flags.some((f) => f.id === 'FLAG-PRAISE-001'));
};
