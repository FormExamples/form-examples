'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  const base = structuredClone(personas[0].state);
  const grade = (state) => engine.calculateWaitingTimeStatus(state, { todayIso: '2026-09-03' });

  // 1. Blank clockStart / priority withholds waitingTimeStatus (and exercises default todayIso()).
  const blank = structuredClone(base);
  blank.waitingList.rttClockStartDate = null;
  blank.waitingList.clinicalPriority = '';
  const rBlank = engine.calculateWaitingTimeStatus(blank);
  assert.equal(rBlank.waitingTimeStatus, '');

  // 2. P6 removed from list -> within-target with R-WTS-P6-001.
  const p6 = structuredClone(base);
  p6.waitingList.rttClockStartDate = '2026-08-01';
  p6.waitingList.clinicalPriority = 'P6';
  const rP6 = grade(p6);
  assert.equal(rP6.waitingTimeStatus, 'within-target');
  assert.ok(rP6.firedRules.some((r) => r.ruleId === 'R-WTS-P6-001'));

  // 3. Breached both priority target (P2 = 4 wks) and 18-week RTT standard (140 days).
  const breached = structuredClone(base);
  breached.waitingList.rttClockStartDate = '2026-04-16';
  breached.waitingList.clinicalPriority = 'P2';
  const rBreached = grade(breached);
  assert.equal(rBreached.waitingTimeStatus, 'breached');
  assert.ok(rBreached.firedRules.some((r) => r.ruleId === 'R-WTS-TARGET-001'));
  assert.ok(rBreached.firedRules.some((r) => r.ruleId === 'R-WTS-RTT-001'));

  // 4. P1a escalation + 2WW cancer + accessibility unmet + missing contact details.
  const flagsCase = structuredClone(base);
  flagsCase.waitingList.rttClockStartDate = '2026-08-25';
  flagsCase.waitingList.clinicalPriority = 'P1a';
  flagsCase.referral.suspectedCancer = 'yes';
  flagsCase.appointment.appointmentDate = '2026-09-25';
  flagsCase.appointment.accessNotes = '';
  flagsCase.patient.accessibilityNeeds = 'Step-free access';
  flagsCase.patient.email = '';
  flagsCase.patient.phone = '';
  flagsCase.patient.postalAddressAsFullText = '';
  const rFlags = grade(flagsCase);
  const fids = new Set((rFlags.additionalFlags || []).map((f) => f.flagId));
  assert.ok(fids.has('F-P1-ESCALATION-001'));
  assert.ok(fids.has('F-2WW-CANCER-001'));
  assert.ok(fids.has('F-ACCESS-UNMET-001'));
  assert.ok(fids.has('F-NO-CONTACT-001'));

  // 5. Approaching breach band (P2 = 28 days; waited 10 days -> 18 days <= 28 days).
  const approach = structuredClone(base);
  approach.waitingList.rttClockStartDate = '2026-08-24';
  approach.waitingList.clinicalPriority = 'P2';
  const rApproach = grade(approach);
  assert.equal(rApproach.waitingTimeStatus, 'approaching-breach');
  assert.ok(rApproach.firedRules.some((r) => r.ruleId === 'R-WTS-APPROACH-001'));
};
