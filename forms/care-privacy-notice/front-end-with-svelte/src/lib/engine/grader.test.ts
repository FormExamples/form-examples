import { describe, expect, it } from 'vitest';
import { createDefaultData } from './factory.js';
import { grade } from './grader.js';
import type { AssessmentData } from './types.js';

function complete(): AssessmentData {
  const d = createDefaultData();
  Object.assign(d.config, {
    practiceName: 'Riverside Medical Practice',
    practiceAddress: '123 High Street, London, SW1A 1AA',
    dpoName: 'Jane Smith',
    dpoContactDetails: 'dpo@riverside.example'
  });
  d.acknowledgment = { checked: true, patientName: 'John Smith', date: '2026-04-15' };
  return d;
}

const ruleIds = (d: AssessmentData) => grade(d).firedRules.map((r) => r.id);
const flagIds = (d: AssessmentData) => grade(d).additionalFlags.map((f) => f.id);

describe('grade', () => {
  it('is complete, with no flags, when every required answer is given', () => {
    expect(grade(complete())).toEqual({
      overallStatus: 'complete',
      completenessPercent: 100,
      firedRules: [],
      additionalFlags: []
    });
  });

  it('is incomplete on a blank form, and fires every rule', () => {
    const r = grade(createDefaultData());
    expect([r.overallStatus, r.completenessPercent]).toEqual(['incomplete', 0]);
    expect(r.firedRules).toHaveLength(7);
  });

  it('is never complete without the tick, the name, or the date', () => {
    const d = complete();
    d.acknowledgment = { checked: false, patientName: '  ', date: '' };
    expect(grade(d).overallStatus).toBe('incomplete');
    expect(ruleIds(d)).toEqual(['REQ-AK-001', 'REQ-AK-002', 'REQ-AK-003']);
    expect(flagIds(d)).toEqual(['FLAG-NOACK-001']);
  });

  it('is incomplete when the signed notice did not name the practice or its DPO', () => {
    const d = complete();
    d.config.practiceName = ' ';
    d.config.dpoName = '';
    expect(grade(d).overallStatus).toBe('incomplete');
    expect(ruleIds(d)).toEqual(['REQ-PC-001', 'REQ-PC-003']);
    const flag = grade(d).additionalFlags.find((f) => f.id === 'FLAG-CONFIG-001');
    expect(flag?.priority).toBe('high');
    expect(flag?.message).toBe('The notice shown to the patient lacks: practice name, DPO name');
  });

  it('asks for a very short name to be checked', () => {
    const d = complete();
    d.acknowledgment.patientName = 'AB';
    expect(grade(d).overallStatus).toBe('complete');
    expect(flagIds(d)).toEqual(['FLAG-NAME-001']);
  });

  it('keeps every rule ID within the 20 characters the database allows', () => {
    for (const id of ruleIds(createDefaultData())) expect(id.length).toBeLessThanOrEqual(20);
  });
});
