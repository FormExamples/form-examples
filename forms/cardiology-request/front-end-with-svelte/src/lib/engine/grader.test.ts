import { describe, it, expect } from 'vitest';
import { createDefaultRequest } from './factory.js';
import { calculateGrade } from './grader.js';
import type { CardiologyRequest } from './types.js';

/** A complete, appropriate referral with a clear safety screen. */
function routine(): CardiologyRequest {
  const d = createDefaultRequest();
  Object.assign(d.clinician, { clinicianName: 'Dr A', referralDate: '2026-06-10' });
  Object.assign(d.patient, {
    givenName: 'Ann',
    familyName: 'Lee',
    dateOfBirth: '1960-01-01',
    nhsNumber: '485 777 3456'
  });
  Object.assign(d.request, {
    requestedService: 'arrhythmia-ep',
    referralReason: 'palpitations',
    clinicalQuestion: 'Is ambulatory monitoring needed?',
    setting: 'community'
  });
  Object.assign(d.symptoms, { symptomPalpitations: true });
  Object.assign(d.redFlags, { ecgDone: true, troponinStatus: 'not-done', bnpStatus: 'normal' });
  d.triage.urgency = 'routine';
  return d;
}
const ids = (d: CardiologyRequest) => calculateGrade(d).firedRules.map((r) => r.ruleId);

describe('cardiology request vetting', () => {
  it('accepts a complete routine referral', () => {
    const r = calculateGrade(routine());
    expect(r).toMatchObject({
      appropriatenessBand: 'usually-appropriate',
      safetyBand: 'ok',
      completenessPercent: 100,
      triageTier: 'routine',
      targetTimeframe: 'Within 6 weeks',
      recommendation: 'accept',
      provisional: false
    });
    expect(r.flags).toEqual([]);
  });

  it('gives no reassuring band to a blank referral', () => {
    const r = calculateGrade(createDefaultRequest());
    expect(r).toMatchObject({
      appropriatenessBand: '',
      safetyBand: '',
      triageTier: '',
      targetTimeframe: '',
      recommendation: 'query-referrer'
    });
    expect(r.flags.map((f) => f.flagId)).toContain('F-INCOMPLETE-SCREEN-001');
  });

  it('withholds "ok" and "routine" for one missing screening answer', () => {
    const d = routine();
    d.redFlags.troponinStatus = '';
    expect(calculateGrade(d)).toMatchObject({
      safetyBand: '',
      triageTier: '',
      missingItems: ['troponin status']
    });
    d.symptoms.nyhaClass = 'iii';
    expect(calculateGrade(d)).toMatchObject({
      safetyBand: 'caution',
      triageTier: 'urgent',
      provisional: true
    });
  });

  it('never lowers a requested emergency review', () => {
    const d = routine();
    d.triage.urgency = 'emergency';
    expect(calculateGrade(d)).toMatchObject({
      triageTier: 'emergency',
      targetTimeframe: 'Same day / immediate',
      recommendation: 'accept'
    });
  });

  it.each(['iii', 'iv'] as const)('makes NYHA class %s urgent', (nyhaClass) => {
    const d = routine();
    d.symptoms.nyhaClass = nyhaClass;
    expect(calculateGrade(d)).toMatchObject({ safetyBand: 'caution', triageTier: 'urgent' });
    expect(ids(d)).toContain('R-TRIAGE-NYHA-ADVANCED');
  });

  it('keeps NYHA class II routine', () => {
    const d = routine();
    d.symptoms.nyhaClass = 'ii';
    expect(calculateGrade(d).triageTier).toBe('routine');
  });

  it('sends suspected ACS or a raised troponin to the emergency pathway', () => {
    const a = routine();
    a.redFlags.suspectedAcs = true;
    const b = routine();
    b.redFlags.troponinStatus = 'elevated';
    for (const d of [a, b]) {
      expect(calculateGrade(d)).toMatchObject({ safetyBand: 'red-flag', triageTier: 'emergency' });
    }
  });

  it('treats typical angina as a red flag and urgent', () => {
    const d = routine();
    Object.assign(d.symptoms, { symptomChestPain: true, chestPainCharacter: 'typical-angina' });
    expect(calculateGrade(d)).toMatchObject({ safetyBand: 'red-flag', triageTier: 'urgent' });
  });

  it('raises syncope, raised BNP and an emergency setting to urgent', () => {
    const a = routine();
    a.symptoms.symptomSyncope = true;
    const b = routine();
    b.redFlags.bnpStatus = 'elevated';
    const c = routine();
    c.request.setting = 'emergency';
    for (const d of [a, b, c]) expect(calculateGrade(d).triageTier).toBe('urgent');
  });

  it('redirects a mismatched service but asks a person about an unmapped one', () => {
    const d = routine();
    d.request.requestedService = 'valve-clinic';
    expect(calculateGrade(d)).toMatchObject({
      appropriatenessBand: 'usually-not-appropriate',
      recommendation: 'redirect'
    });
    d.request.requestedService = 'inherited-cardiac-conditions';
    expect(calculateGrade(d)).toMatchObject({
      appropriatenessBand: 'may-be-appropriate',
      recommendation: 'query-referrer'
    });
  });
});
