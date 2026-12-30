'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const rich = personas[1] || personas[0];
  assert.ok(rich, 'expected persona');

  const clone = (mut) => {
    const s = structuredClone(rich.state);
    mut(s);
    return s;
  };

  // Few quality goals (1), few non-draft ADRs (1), and flat decomposition (>=6 blocks, no nesting).
  {
    const s = clone((d) => {
      d.qualityGoals = d.qualityGoals.slice(0, 1);
      d.architecturalDecisions = d.architecturalDecisions.slice(0, 1);
      const sampleBlock = d.buildingBlocks[0];
      d.buildingBlocks = Array.from({ length: 6 }, (_, i) => ({
        ...sampleBlock,
        ordinal: i + 1,
        name: `Block ${i + 1}`,
        parentOrdinal: null
      }));
    });
    const g = engine.calculateMaturity(s);
    const flags = g.additionalFlags || g.flaggedIssues || engine.detectFlags(s);
    assert.ok(flags.some((f) => f.category === 'few-quality-goals'));
    assert.ok(flags.some((f) => f.category === 'few-adrs'));
    assert.ok(flags.some((f) => f.category === 'flat-decomposition'));
  }

  // Nested decomposition (>=6 blocks with a child) suppresses flat-decomposition.
  {
    const s = clone((d) => {
      const sampleBlock = d.buildingBlocks[0];
      d.buildingBlocks = Array.from({ length: 6 }, (_, i) => ({
        ...sampleBlock,
        ordinal: i + 1,
        name: `Block ${i + 1}`,
        parentOrdinal: i === 5 ? 1 : null
      }));
    });
    const g = engine.calculateMaturity(s);
    const flags = g.additionalFlags || g.flaggedIssues || engine.detectFlags(s);
    assert.ok(!flags.some((f) => f.category === 'flat-decomposition'));
  }
};
