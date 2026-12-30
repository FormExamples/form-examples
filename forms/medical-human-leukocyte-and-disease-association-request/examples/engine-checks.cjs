'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const b27 = personas.find((p) => p.name === 'b27-suspected-spondyloarthritis-complete');
  assert.ok(b27, 'expected b27 persona');

  const clone = (mut) => {
    const s = structuredClone(b27.state);
    mut(s);
    return s;
  };

  // No test selected -> R-APPROP-UNSPECIFIED, completeness < 100, query-referrer.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.tests.hlaB27 = false;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
  }

  // HLA-B*57:01 with no plannedDrug and no indicationCategory -> R-APPROP-03.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.tests.hlaB27 = false;
        d.tests.hlaB5701 = true;
        d.clinical.indicationCategory = '';
        d.clinical.plannedDrug = '';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-03'));
  }

  // Missing identifier counts, missing sample volume, unconfirmed consent, urgentTesting without reason, highRiskSample with description.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.sample.identifiersOnSampleCount = null;
        d.sample.sampleVolumeMl = null;
        d.requester.consentAndIdentityConfirmed = false;
        d.urgency.urgentTesting = true;
        d.urgency.urgentTestingReason = '';
        d.urgency.highRiskSample = true;
        d.urgency.highRiskDescription = 'Known HIV/HBV';
      })
    );
    assert.equal(g.identitySafetyBand, 'caution');
    assert.equal(g.triageTier, 'urgent');
    assert.equal(g.recommendation, 'query-referrer');
    const ruleIds = new Set(g.firedRules.map((r) => r.ruleId));
    assert.ok(ruleIds.has('R-ID-3PT-02'));
    assert.ok(ruleIds.has('R-ID-VOL-02'));
    assert.ok(ruleIds.has('R-ID-CONSENT-01'));
    assert.ok(ruleIds.has('R-TRIAGE-02'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-URGENT-REASON-001'));
    const hr = g.flags.find((f) => f.flagId === 'F-HIGH-RISK-001');
    assert.ok(hr && hr.description.includes('Known HIV/HBV'));
  }

  // Clearing reportEmail (and copyOfReportTo) -> completeness 90%, query-referrer, F-REPORT-DEST-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.referrer.reportEmail = '';
        d.referrer.copyOfReportTo = '';
      })
    );
    assert.equal(g.completenessPercent, 90);
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.flags.some((f) => f.flagId === 'F-REPORT-DEST-001'));
  }
};
