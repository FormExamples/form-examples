import { describe, it, expect } from 'vitest';
import { evaluateFitness } from './composite-grader.js';
import { createEmptyAssessment } from './factory.js';
import { addDaysIso } from './utils.js';
import type { MedifAssessment } from './types.js';

const FLIGHT = '2026-09-10';
const before = (days: number) => addDaysIso(FLIGHT, -days);

/** A signed form with every scored question answered and nothing to declare. */
function well(change: Partial<MedifAssessment> = {}): MedifAssessment {
  return {
    ...createEmptyAssessment(),
    outboundDate: FLIGHT,
    passengerSex: 'female',
    reasonEquipment: 'no',
    reasonRecentAcuteEvent: 'no',
    reasonUnstableCondition: 'no',
    reasonCommunicableDisease: 'no',
    reasonPregnancy: 'no',
    reasonMobilityEscort: 'no',
    reasonPsychiatric: 'no',
    unstableAngina: 'no',
    nyhaClass: 'I',
    restingSpo2Percent: 98,
    asthmaSeverity: 'none',
    copdSeverity: 'none',
    cabinGasRisk: 'none',
    recentFractureCast: 'no',
    scubaDivingWithin24h: 'no',
    isPregnant: 'no',
    communicableDiseaseStatus: 'none',
    isolationRequired: 'no',
    requiresSupplementalOxygen: 'no',
    requiresPoc: 'no',
    requiresStretcher: 'no',
    requiresIncubator: 'no',
    requiresIvPump: 'no',
    requiresMedicalEscort: 'no',
    dangerousGoodsBatteryDeclaration: 'no',
    physicianDeclaration: 'fit',
    physicianSignatureDate: before(3),
    ...change
  };
}
const band = (change: Partial<MedifAssessment>) => evaluateFitness(well(change)).band;
const ids = (change: Partial<MedifAssessment>) =>
  evaluateFitness(well(change)).firedRules.map((r) => r.id);

describe('evaluateFitness', () => {
  it('gives no band to a blank form', () => {
    const r = evaluateFitness(createEmptyAssessment());
    expect(r.band).toBe('');
    expect(r.deskRecommendation).toContain('Complete the form');
    expect(r.safetyFlags.map((f) => f.id)).toEqual(['F-INCOMPLETE']);
  });

  it('is fit when every scored question is answered and no rule fires', () => {
    const r = evaluateFitness(well());
    expect(r).toMatchObject({ band: 'fit', provisional: false, missingItems: [], safetyFlags: [] });
  });

  it('withholds fit while one scored question is unanswered', () => {
    const r = evaluateFitness(well({ isolationRequired: '' }));
    expect(r.band).toBe('');
    expect(r.missingItems).toEqual(['isolation required']);
  });

  it('shows a raised band as provisional while questions are unanswered', () => {
    const r = evaluateFitness(well({ requiresStretcher: 'yes', isolationRequired: '' }));
    expect(r).toMatchObject({ band: 'requires-review', provisional: true });
  });

  it.each([
    ['pneumothorax recorded as a trapped-gas risk', { cabinGasRisk: 'pneumothorax' as const }],
    ['pneumothorax 13 days before the flight', { recentPneumothoraxDate: before(13) }],
    ['isolation required', { isolationRequired: 'yes' as const }],
    ['a physician declaration of unfit', { physicianDeclaration: 'unfit' as const }],
    ['infectious disease', { communicableDiseaseStatus: 'infectious' as const }],
    ['myocardial infarction 6 days before the flight', { recentMiDate: before(6) }],
    ['unstable angina', { unstableAngina: 'yes' as const }],
    ['haemoglobin 74', { haemoglobinGPerL: 74 }],
    ['resting SpO2 84', { restingSpo2Percent: 84 }],
    ['a failed hypoxic challenge', { hypoxicChallengeResult: 'fail' as const }],
    ['scuba diving', { scubaDivingWithin24h: 'yes' as const }],
    [
      'singleton pregnancy at 37 weeks',
      { isPregnant: 'yes' as const, pregnancyType: 'singleton' as const, gestationWeeks: 37 }
    ],
    [
      'twin pregnancy at 33 weeks',
      { isPregnant: 'yes' as const, pregnancyType: 'twins' as const, gestationWeeks: 33 }
    ],
    ['abdominal gas with no surgery date', { cabinGasRisk: 'intra-abdominal-gas' as const }]
  ])('is unfit to fly with %s', (_name, change) => {
    expect(band(change)).toBe('unfit-to-fly');
  });

  it('measures intervals to the flight date, not to today', () => {
    expect(ids({ recentMiDate: before(7) })).not.toContain('R-CARDIAC-ACUTE-MI-7D');
    expect(ids({ recentStrokeDate: before(13) })).toEqual(['R-EVENT-STROKE-14D']);
    expect(ids({ recentStrokeDate: before(14) })).toEqual([]);
  });

  it('uses the surgical site for the recovery window', () => {
    expect(ids({ lastSurgeryDate: before(13), lastSurgerySite: 'Laparotomy' })).toEqual([
      'R-EVENT-LAPAROTOMY-14D'
    ]);
    expect(ids({ lastSurgeryDate: before(20), lastSurgerySite: 'Thoracotomy' })).toEqual([
      'R-EVENT-THORACIC-21D'
    ]);
    expect(ids({ lastSurgeryDate: before(13), lastSurgerySite: 'Knee' })).toEqual([]);
  });

  it('needs review 7 to 14 days after an uncomplicated infarction', () => {
    expect(ids({ recentMiDate: before(8) })).toEqual(['R-CARDIAC-MI-14D']);
    expect(ids({ recentMiDate: before(15) })).toEqual([]);
  });

  it('needs review when the physician cannot decide', () => {
    expect(band({ physicianDeclaration: 'unable-to-determine' })).toBe('requires-review');
  });

  it('grades oxygen by flow rate', () => {
    expect(band({ requiresSupplementalOxygen: 'yes', oxygenFlowRateLpm: 4 })).toBe(
      'fit-with-conditions'
    );
    expect(band({ requiresSupplementalOxygen: 'yes', oxygenFlowRateLpm: 5 })).toBe(
      'requires-review'
    );
  });

  it('is valid for ten days after signature, and needs a new signature after that', () => {
    expect(evaluateFitness(well({ physicianSignatureDate: '2026-09-07' })).validUntil).toBe(
      '2026-09-17'
    );
    expect(ids({ physicianSignatureDate: before(11) })).toEqual(['R-COMP-FORM-EXPIRED']);
  });
});
