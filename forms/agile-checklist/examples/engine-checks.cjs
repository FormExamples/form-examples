'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Wholly unanswered section exercises s.percent === null branch in maturity rules.
  {
    const s = structuredClone(base.state);
    for (const k of Object.keys(s.answers)) {
      if (k.startsWith('t')) s.answers[k] = '';
    }
    const g = engine.calculateMaturity(s);
    assert.equal(g.teams.band, 'unanswered');
    assert.equal(g.teams.percent, null);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-TEAMS-UNANSWERED'));
  }

  // HTML comparison helper module (quadrant classification, sister CSV parser, team pairing).
  if (engine.comparison) {
    const cmp = engine.comparison;
    assert.equal(cmp.coerceMaturity('mature'), 'mature');
    assert.equal(cmp.coerceMaturity('unknown-band'), 'insufficient-data');

    assert.equal(cmp.quadrantFor('insufficient-data', 'mature'), 'insufficient-data');
    assert.equal(cmp.quadrantFor('optimising', 'mature'), 'healthy-adoption');
    assert.equal(cmp.quadrantFor('mature', 'developing'), 'aspirational-gap');
    assert.equal(cmp.quadrantFor('initial', 'optimising'), 'cargo-cult');
    assert.equal(cmp.quadrantFor('initial', 'ad-hoc'), 'pre-agile');

    assert.throws(() => cmp.readSisterCsv(''), /empty CSV/);
    assert.throws(() => cmp.readSisterCsv('team,organisation\nAlpha,Org'), /missing required column/);

    const pCsv = [
      'team,organisation,date,maturity,meanScore',
      '"Alpha ""One""",Acme,2026-01-01,initial,2.10',
      '"Alpha ""One""",Acme,2026-06-01,optimising,4.65',
      'Beta,Acme,2026-05-01,developing,3.00'
    ].join('\r\n');
    const bCsv = [
      'team,organisation,date,maturity,overallPercent',
      '"Alpha ""One""",Acme,2026-06-01,mature,88',
      'Gamma,Acme,2026-06-01,initial,30'
    ].join('\n');

    const pRows = cmp.readSisterCsv(pCsv);
    const bRows = cmp.readSisterCsv(bCsv);
    assert.equal(pRows[1].scoreDisplay, '4.65');
    assert.equal(bRows[0].scoreDisplay, '88%');

    const paired = cmp.pairSubmissions(pRows, bRows);
    assert.equal(paired.length, 3);
    assert.equal(paired.find((x) => x.team === 'Alpha "One"').quadrant, 'healthy-adoption');
    assert.equal(paired.find((x) => x.team === 'Beta').quadrant, 'insufficient-data');
    assert.equal(paired.find((x) => x.team === 'Gamma').quadrant, 'insufficient-data');
  }
};
