import { describe, expect, it } from 'vitest';
import { emptyCertificate, type Certificate } from './types';
import { addDays, monthsBetween, validateCertificate } from './validation-rules';

function yellowFever(patch: Partial<Certificate> = {}): Certificate {
  return {
    ...emptyCertificate(),
    centreName: 'Travel Clinic',
    clinicianName: 'Dr A. Clinician',
    patientFamilyName: 'Traveller',
    patientGivenName: 'Ada',
    patientBirthDate: '1990-01-01',
    patientSex: 'female',
    patientNationalityAlpha3: 'GBR',
    patientSignature: 'Ada Traveller',
    declaredPregnancy: 'no',
    declaredBreastfeeding: 'no',
    declaredImmunosuppression: 'no',
    entryDisease: 'yellow-fever',
    entryVaccineName: 'Stamaril',
    entryManufacturer: 'Sanofi',
    entryBatchNumber: 'YF-2026-001',
    entryVaccinationDate: '2026-01-01',
    entryClinicianSignature: 'signature.png',
    entryClinicianProfessionalStatus: 'RN',
    entryValidityStartsOn: '2026-01-11',
    entryValidityIsLifetime: 'yes',
    entryCentreStampApplied: 'yes',
    ...patch
  };
}

const codes = (c: Certificate) => validateCertificate(c).firedRules.map((r) => r.code);

describe('validateCertificate', () => {
  it('accepts a complete yellow-fever certificate for life', () => {
    const report = validateCertificate(yellowFever());
    expect(report.firedRules).toEqual([]);
    expect(report.validityStatus).toBe('valid');
    expect(report.validUntil).toBe('lifetime');
  });

  it('never calls a blank certificate valid, nor gives it a lifetime validity', () => {
    const report = validateCertificate(emptyCertificate());
    expect(report.overallValid).toBe(false);
    expect(report.validityStatus).toBe('incomplete');
    expect(report.validUntil).toBe('');
    expect(codes(emptyCertificate())).toEqual(['VAL005', 'VAL006', 'VAL007', 'VAL014']);
  });

  it('fires VAL006 for a missing signature even when the professional status is given', () => {
    const report = validateCertificate(yellowFever({ entryClinicianSignature: '' }));
    expect(report.firedRules.map((r) => [r.code, r.severity])).toEqual([['VAL006', 'error']]);
    expect(report.overallValid).toBe(false);
  });

  it('fires VAL006 for a missing professional status even when signed', () => {
    expect(codes(yellowFever({ entryClinicianProfessionalStatus: '' }))).toEqual(['VAL006']);
  });

  it('gives lifetime validity to yellow fever only', () => {
    const polio = yellowFever({ entryDisease: 'polio', entryValidityIsLifetime: '' });
    expect(validateCertificate(polio).validUntil).toBe('');
    expect(codes(polio)).toEqual(['VAL013']);
    const ticked = validateCertificate({ ...polio, entryValidityIsLifetime: 'yes' });
    expect(ticked.validUntil).toBe('');
    expect(ticked.overallValid).toBe(false);
    const dated = validateCertificate({ ...polio, entryValidityEndsOn: '2027-01-11' });
    expect(dated.validUntil).toBe('2027-01-11');
    expect(dated.overallValid).toBe(true);
  });

  it('ignores a printed end date on a yellow-fever certificate', () => {
    const report = validateCertificate(
      yellowFever({ entryValidityEndsOn: '2036-01-11', entryValidityIsLifetime: '' })
    );
    expect(report.firedRules.map((r) => r.code)).toEqual(['VAL004']);
    expect(report.validUntil).toBe('lifetime');
    expect(report.overallValid).toBe(true);
  });

  it('checks the dates', () => {
    const future = addDays(new Date().toISOString().slice(0, 10), 30);
    expect(
      codes(
        yellowFever({ entryVaccinationDate: future, entryValidityStartsOn: addDays(future, 10) })
      )
    ).toEqual(['VAL001']);
    expect(codes(yellowFever({ entryValidityStartsOn: '2025-12-31' }))).toEqual([
      'VAL002',
      'VAL003'
    ]);
    expect(codes(yellowFever({ entryValidityStartsOn: '2026-01-10' }))).toEqual(['VAL003']);
  });

  it('counts completed months and years at the age limits', () => {
    expect(monthsBetween('2025-04-02', '2026-01-01')).toBe(8);
    expect(codes(yellowFever({ patientBirthDate: '2025-04-02' }))).toEqual(['VAL008']);
    expect(codes(yellowFever({ patientBirthDate: '2025-04-01' }))).toEqual([]);
    expect(codes(yellowFever({ patientBirthDate: '1966-01-01' }))).toEqual(['VAL009']);
    expect(codes(yellowFever({ patientBirthDate: '1966-01-02' }))).toEqual([]);
  });

  it('warns about contraindications, declared or not asked about', () => {
    expect(codes(yellowFever({ declaredPregnancy: 'yes' }))).toEqual(['VAL010']);
    expect(codes(yellowFever({ declaredImmunosuppression: 'yes' }))).toEqual(['VAL011']);
    expect(codes(yellowFever({ declaredImmunosuppression: '' }))).toEqual(['VAL017']);
  });

  it('needs a stamp, manufacturer, batch number and a waiver reason', () => {
    expect(codes(yellowFever({ entryCentreStampApplied: 'no' }))).toEqual(['VAL007']);
    expect(codes(yellowFever({ entryBatchNumber: ' ' }))).toEqual(['VAL005']);
    expect(codes(yellowFever({ medicalWaiver: 'yes' }))).toEqual(['VAL016']);
  });
});
