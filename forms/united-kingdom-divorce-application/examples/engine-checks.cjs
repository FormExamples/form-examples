'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Missing setup, marriage date, domestic abuse answer, certificate language,
  // party names, sole service fields, children answer, financial intent, and unknown stage.
  {
    const d = structuredClone(personas[0].state);
    d.application.applicationType = '';
    d.application.stage = '';
    d.application.domesticAbuseRisk = '';
    d.marriage.marriageDate = null;
    d.marriage.certificateInEnglish = '';
    d.parties.applicantName = '';
    d.parties.respondentAddressKnown = '';
    d.children.childrenUnder18 = '';
    d.finances.financialOrderIntended = '';
    const r = engine.validateApplication(d);
    const ids = new Set(r.rules.map((rule) => rule.id));
    assert.ok(ids.has('R-SETUP-MISSING-01'));
    assert.ok(ids.has('R-MARRIAGE-DATE-MISSING-01'));
    assert.ok(ids.has('R-DOMESTIC-ABUSE-UNANSWERED-01'));
    assert.ok(ids.has('R-CERTIFICATE-LANGUAGE-UNANSWERED-01'));
    assert.ok(ids.has('R-PARTY-NAMES-MISSING-01'));
    assert.ok(ids.has('R-SERVICE-UNANSWERED-01'));
    assert.ok(ids.has('R-CHILDREN-UNANSWERED-01'));
    assert.ok(ids.has('R-FINANCIAL-INTENT-UNANSWERED-01'));
    assert.equal(engine.earliestEligibleDate(d), '');
    assert.equal(engine.stageGateNotMet(d), false);
  }

  // Children under 18 answered yes with arrangements left blank.
  {
    const d = structuredClone(personas[0].state);
    d.children.childrenUnder18 = 'yes';
    d.children.childrenArrangements = '';
    const r = engine.validateApplication(d);
    assert.ok(r.rules.some((rule) => rule.id === 'R-CHILDREN-ARRANGEMENTS-UNANSWERED-01'));
  }

  // Final-order stage with missing conditional-order date and unanswered financial-order status.
  {
    const d = structuredClone(personas[11].state);
    d.progress.conditionalOrderGrantedDate = null;
    d.finances.financialOrderIntended = 'yes';
    d.finances.financialOrderApplied = '';
    const r = engine.validateApplication(d);
    const ids = new Set(r.rules.map((rule) => rule.id));
    assert.ok(ids.has('R-CONDITIONAL-ORDER-DATE-MISSING-01'));
    assert.ok(ids.has('R-FINANCIAL-ORDER-STATUS-01'));
  }
};
