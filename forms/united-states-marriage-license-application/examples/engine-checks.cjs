'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Confidential license in CA + second applicant SSN declined + prior marriage ending after application date.
  {
    const d = structuredClone(personas[0].state);
    d.jurisdiction.licenseType = 'confidential';
    d.applicantOne.maritalStatus = 'divorced';
    d.applicantOne.priorMarriageEndedDate = '2026-12-01';
    d.applicantTwo.ssnStatus = 'declined';
    const r = engine.validateApplication(d);
    assert.equal(r.applicationClass, 'incomplete');
    const flags = engine.detectFlaggedIssues(d);
    assert.ok(flags.some((f) => f.id === 'F-USMLA-023'));
    if (typeof engine.gradeApplication === 'function') {
      const full = engine.gradeApplication(d);
      assert.equal(full.applicationClass, 'incomplete');
    }
  }

  // Florida: minor below floor (age 15 < 17) + nonresident waiting-period waiver (both applicants outside FL).
  {
    const d = structuredClone(personas[3].state);
    d.jurisdiction.state = 'FL';
    d.jurisdiction.applicationDate = '2026-08-20';
    d.applicantOne.dateOfBirth = '2011-01-01';
    d.applicantOne.residenceState = 'GA';
    d.applicantTwo.residenceState = 'NY';
    const r = engine.validateApplication(d);
    assert.equal(r.applicationClass, 'not-eligible');
  }
};
