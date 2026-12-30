'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  if (typeof engine.likertOptions === 'function') {
    assert.ok(engine.likertOptions('agreement').length > 0);
    assert.ok(engine.likertOptions('frequency').length > 0);
  }

  // Free-text distress + PII flags.
  {
    const s = structuredClone(base.state);
    s.additionalComments.otherComments =
      'I cannot cope and feel hopeless. My name is John Smith (john.smith@example.com).';
    const g = engine.gradeStress(s);
    const flags = engine.detectAdditionalFlags(s, g.domains);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-TEXT-DISTRESS'));
    assert.ok(ids.has('FLAG-TEXT-PII'));
  }

  // Catch-all FLAG-DOMAIN-MOD: no other flags, >=2 domains at 'moderate'.
  {
    const s = structuredClone(base.state);
    s.additionalComments.mostStressfulAspect = '';
    s.additionalComments.suggestionsForImprovement = '';
    s.additionalComments.otherComments = '';
    // Keep relationships healthy so no harassment/bullying flags fire.
    for (const k of Object.keys(s.relationships)) s.relationships[k] = 1;
    const mockDomains = {
      demands: { category: 'moderate', mean: 3.8 },
      control: { category: 'moderate', mean: 3.8 },
      managerSupport: { category: 'low', mean: 4.8 },
      peerSupport: { category: 'low', mean: 4.8 },
      relationships: { category: 'low', mean: 4.9 },
      role: { category: 'low', mean: 5.0 },
      change: { category: 'low', mean: 4.5 }
    };
    const flags = engine.detectAdditionalFlags(s, mockDomains);
    assert.ok(flags.some((f) => f.id === 'FLAG-DOMAIN-MOD'));
  }
};
