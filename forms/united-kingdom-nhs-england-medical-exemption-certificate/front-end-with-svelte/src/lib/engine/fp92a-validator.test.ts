import { describe, expect, it } from 'vitest';
import { emptyApplication } from './factory';
import { fp92aRules } from './fp92a-rules';
import { evaluateFp92a } from './fp92a-validator';
import type { Fp92aApplication } from './types';
import { ageInYears, looksLikeNhsNumber, nextAction, outcomeLabel } from './utils';

/** A birth date that makes the patient exactly this old today. */
function bornYearsAgo(years: number): string {
  const d = new Date();
  return `${d.getFullYear() - years}-01-01`;
}

/** A finished, signed application with no condition selected. */
function complete(patch: Partial<Fp92aApplication> = {}): Fp92aApplication {
  return {
    ...emptyApplication(),
    practitionerName: 'Dr A. Practitioner',
    registrationBody: 'GMC',
    registrationNumber: '1234567',
    practiceName: 'Surgery',
    completedDate: '2026-05-10',
    patientFamilyName: 'Patient',
    patientGivenName: 'Alex',
    patientBirthDate: bornYearsAgo(40),
    patientSex: 'male',
    patientNhsNumber: '943 476 5919',
    patientAddress: '1 Road',
    patientPostcode: 'LS1 1AA',
    recordsAccess: 'yes',
    signaturePresent: 'yes',
    ...patch
  };
}

const outcome = (patch: Partial<Fp92aApplication>) => evaluateFp92a(complete(patch)).outcome;
const flagIds = (data: Fp92aApplication) => evaluateFp92a(data).additionalFlags.map((f) => f.id);

describe('FP92A outcome', () => {
  it('leaves a blank form undecided', () => {
    const r = evaluateFp92a(emptyApplication());
    expect(r.outcome).toBe('');
    expect(outcomeLabel(r.outcome)).toBe('Incomplete');
    expect(r.validUntil).toBe('');
    expect(flagIds(emptyApplication())).toContain('FLAG-INCOMPLETE');
  });

  it('gives five years from completion for a confirmed condition', () => {
    const r = evaluateFp92a(complete({ conditions: ['myasthenia-gravis'] }));
    expect(r.outcome).toBe('eligible');
    expect([r.validFrom, r.validUntil]).toEqual(['2026-05-10', '2031-05-10']);
    expect(r.additionalFlags).toEqual([]);
  });

  it('withholds "eligible" while the signature or records access is missing', () => {
    for (const patch of [
      { signaturePresent: '' },
      { signaturePresent: 'no' },
      { recordsAccess: '' }
    ] as Partial<Fp92aApplication>[]) {
      const r = evaluateFp92a(complete({ conditions: ['myasthenia-gravis'], ...patch }));
      expect(r.outcome).toBe('');
      expect(r.validFrom).toBe('');
      expect(r.missingItems).toHaveLength(1);
    }
  });

  it('is ineligible when a finished form selects no condition', () => {
    expect(outcome({})).toBe('ineligible');
  });

  it('asks for the detail that the published wording depends on', () => {
    const cases: [Partial<Fp92aApplication>, Partial<Fp92aApplication>][] = [
      [
        { conditions: ['permanent-fistula'] },
        { fistulaSite: 'ileostomy', applianceType: 'two-piece-bag' }
      ],
      [{ conditions: ['hypoadrenalism'] }, { hypoadrenalismSubstitutionTherapy: 'yes' }],
      [{ conditions: ['diabetes-mellitus-not-diet-only'] }, { diabetesTreatmentMode: 'insulin' }],
      [{ conditions: ['myxoedema'] }, { myxoedemaThyroidReplacement: 'yes' }],
      [{ conditions: ['epilepsy-on-anticonvulsant'] }, { continuousAnticonvulsantTherapy: 'yes' }],
      [
        { conditions: ['continuing-physical-disability'], cannotLeaveHomeUnaided: 'yes' },
        { disabilityPermanent: 'yes' }
      ],
      [
        { conditions: ['cancer-or-effects'], histologyConfirmed: 'yes' },
        { cancerTreatmentPhase: 'active-treatment' }
      ]
    ];
    for (const [selected, detail] of cases) {
      expect(outcome(selected)).toBe('requires-clarification');
      expect(outcome({ ...selected, ...detail })).toBe('eligible');
    }
  });

  it('keeps cancer with pending histology for clarification', () => {
    expect(
      outcome({
        conditions: ['cancer-or-effects'],
        cancerTreatmentPhase: 'active-treatment',
        histologyConfirmed: 'pending'
      })
    ).toBe('requires-clarification');
  });

  it('rules out the published exclusions', () => {
    for (const patch of [
      { conditions: ['diabetes-mellitus-not-diet-only'], diabetesTreatmentMode: 'diet-only' },
      { conditions: ['continuing-physical-disability'], disabilityPermanent: 'no' },
      { conditions: ['continuing-physical-disability'], cannotLeaveHomeUnaided: 'no' },
      { conditions: ['epilepsy-on-anticonvulsant'], continuousAnticonvulsantTherapy: 'no' },
      { conditions: ['myxoedema'], myxoedemaThyroidReplacement: 'no' },
      { conditions: ['hypoadrenalism'], hypoadrenalismSubstitutionTherapy: 'no' }
    ] as Partial<Fp92aApplication>[]) {
      expect(outcome(patch)).toBe('ineligible');
    }
  });

  it('does not let an excluded condition cancel a confirmed one', () => {
    const r = evaluateFp92a(
      complete({
        conditions: ['hypoadrenalism', 'diabetes-mellitus-not-diet-only'],
        hypoadrenalismSubstitutionTherapy: 'yes',
        diabetesTreatmentMode: 'diet-only'
      })
    );
    expect(r.outcome).toBe('eligible');
    expect(r.eligibleConditions).toEqual(['hypoadrenalism']);
    expect(r.additionalFlags.map((f) => f.id)).toEqual(['FLAG-DIET-ONLY-DIABETES']);
  });
});

describe('FP92A other routes', () => {
  it('sends pregnancy to FW8 before any age exemption', () => {
    const r = evaluateFp92a(
      complete({
        conditions: ['myasthenia-gravis'],
        patientSex: 'female',
        pregnancyStatus: 'pregnant',
        patientBirthDate: bornYearsAgo(15)
      })
    );
    expect([r.outcome, r.redirectTo]).toEqual(['ineligible', 'FW8']);
    expect(nextAction(r.outcome, r.redirectTo)).toContain('FW8');
  });

  it('sends patients under 16, 60 or over, or 16 to 18 in education to the age exemption', () => {
    for (const patch of [
      { patientBirthDate: bornYearsAgo(15) },
      { patientBirthDate: bornYearsAgo(60) },
      { patientBirthDate: bornYearsAgo(17), fullTimeEducation: 'yes' }
    ] as Partial<Fp92aApplication>[]) {
      expect(
        evaluateFp92a(complete({ conditions: ['myasthenia-gravis'], ...patch })).redirectTo
      ).toBe('age-exemption');
    }
    expect(outcome({ conditions: ['myasthenia-gravis'], patientBirthDate: bornYearsAgo(17) })).toBe(
      ''
    );
  });

  it('asks for the pregnancy status unless the patient is male', () => {
    expect(evaluateFp92a(complete({ patientSex: 'female' })).missingItems).toEqual([
      'pregnancy status'
    ]);
  });
});

describe('FP92A rules and flags', () => {
  it('has unique rule IDs that fit the database column', () => {
    const ids = fp92aRules.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.length <= 64)).toBe(true);
  });

  it('flags a previous certificate that is still active', () => {
    const data = complete({ previousCertificateExpiry: '2999-01-01' });
    expect(flagIds(data)).toContain('FLAG-ACTIVE-CERTIFICATE-EXISTS');
    expect(evaluateFp92a(data).firedRules.map((r) => r.id)).toContain('FP92A-RENEWAL-KIND');
  });

  it('reads NHS numbers and ages', () => {
    expect(looksLikeNhsNumber('943 476 5919')).toBe(true);
    expect(looksLikeNhsNumber('943 476 591')).toBe(false);
    expect(looksLikeNhsNumber('a9434765919')).toBe(false);
    expect(ageInYears('')).toBeNull();
    expect(ageInYears(bornYearsAgo(40))).toBe(40);
  });
});
