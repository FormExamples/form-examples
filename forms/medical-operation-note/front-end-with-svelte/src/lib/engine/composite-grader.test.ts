import { describe, it, expect } from 'vitest';
import { calculateOperationGrade } from './composite-grader.js';
import { createEmptyOperationNote } from './factory.js';
import type { ClavienDindoGrade, CompositeRisk, OperationNote } from './types.js';
import { classifyBloodLoss } from './utils.js';

/** Every scored question answered with an uneventful answer. */
function uneventful(): OperationNote {
  const d = createEmptyOperationNote();
  d.operation.hospital = 'City General';
  d.team.leadSurgeonName = 'A Surgeon';
  d.diagnoses.procedurePerformed = 'Laparoscopic cholecystectomy';
  d.anaesthesia.anaestheticEvent = 'none';
  Object.assign(d.safety, {
    swabCountFirst: 10,
    swabCountFinal: 10,
    swabCountAgreed: 'yes',
    needleCountFirst: 4,
    needleCountFinal: 4,
    needleCountAgreed: 'yes',
    instrumentCountFirst: 30,
    instrumentCountFinal: 30,
    instrumentCountAgreed: 'yes',
    estimatedBloodLossMl: 50,
    transfusionPrbcUnits: 0,
    massiveHaemorrhageProtocolActivated: 'no',
    intraOpComplication: 'no',
    clavienDindoGrade: '0',
    neverEventFlagged: 'no',
    retainedItemSuspected: 'no',
    conversionToOpen: 'no',
    intraOpArrest: 'no'
  });
  Object.assign(d.postOp, { preOpPlannedDestination: 'ward', recoveryDestination: 'ward' });
  Object.assign(d.summary, { asaPhysicalStatus: 2, finalAttestation: 'yes' });
  return d;
}
const ids = (d: OperationNote) => calculateOperationGrade(d).firedRules.map((r) => r.ruleId);
const flags = (d: OperationNote) => calculateOperationGrade(d).additionalFlags.map((f) => f.flagId);

describe('composite operative risk', () => {
  it('is routine only when every scored question is answered', () => {
    const r = calculateOperationGrade(uneventful());
    expect(r).toMatchObject({ compositeRisk: 'routine', provisional: false, countsAgreed: 'yes' });
    expect(r.firedRules).toEqual([]);
    expect(r.additionalFlags).toEqual([]);
  });

  it('withholds the band on a blank note', () => {
    const r = calculateOperationGrade(createEmptyOperationNote());
    expect(r).toMatchObject({
      compositeRisk: '',
      clavienDindoGrade: '',
      bloodLossBand: '',
      countsAgreed: ''
    });
    expect(r.missingItems).toContain('swab count agreed');
    expect(r.additionalFlags.map((f) => f.flagId)).toContain('F-INCOMPLETE');
  });

  it('withholds routine for one missing answer and shows a raised band as provisional', () => {
    const d = uneventful();
    d.safety.neverEventFlagged = '';
    expect(calculateOperationGrade(d).compositeRisk).toBe('');
    d.safety.conversionToOpen = 'yes';
    expect(calculateOperationGrade(d)).toMatchObject({
      compositeRisk: 'high-risk',
      provisional: true
    });
    d.safety.intraOpArrest = 'yes';
    expect(calculateOperationGrade(d)).toMatchObject({
      compositeRisk: 'critical',
      provisional: false
    });
  });

  // Dindo, Demartines and Clavien, Ann Surg 2004;240:205-213, and the form's mapping table
  it.each<[ClavienDindoGrade, CompositeRisk]>([
    ['I', 'complicated'],
    ['II', 'complicated'],
    ['IIIa', 'high-risk'],
    ['IIIb', 'high-risk'],
    ['IVa', 'critical'],
    ['IVb', 'critical'],
    ['V', 'critical']
  ])('maps Clavien–Dindo %s to %s', (grade, band) => {
    const d = uneventful();
    d.safety.intraOpComplication = 'yes';
    d.safety.clavienDindoGrade = grade;
    expect(calculateOperationGrade(d).compositeRisk).toBe(band);
    expect(ids(d)).toEqual([`R-CD-${grade}`]);
  });

  it('grades a complication without a Clavien–Dindo grade as at least complicated', () => {
    const d = uneventful();
    d.safety.intraOpComplication = 'yes';
    expect(calculateOperationGrade(d)).toMatchObject({
      compositeRisk: 'complicated',
      provisional: true
    });
  });

  it.each([
    [100, 'minimal'],
    [500, 'mild'],
    [501, 'moderate'],
    [1500, 'moderate'],
    [1501, 'severe'],
    [3000, 'severe'],
    [3001, 'massive']
  ])('puts %i mL in the %s band', (ml, band) => {
    expect(classifyBloodLoss(ml)).toBe(band);
  });

  it('treats a missing swab as critical, even when the count is marked agreed', () => {
    const d = uneventful();
    d.safety.swabCountFinal = 9;
    expect(calculateOperationGrade(d)).toMatchObject({
      compositeRisk: 'critical',
      countsAgreed: 'no'
    });
    expect(ids(d)).toEqual(['R-COUNT-swab-mismatch']);
    expect(flags(d)).toContain('F-INCORRECT-COUNT');
    d.safety.countDiscrepancyResolution = 'Swab found in the bin; X-ray clear';
    expect(calculateOperationGrade(d).compositeRisk).toBe('high-risk');
  });

  it('treats any count not agreed as critical', () => {
    const d = uneventful();
    d.safety.needleCountAgreed = 'no';
    d.safety.countDiscrepancyResolution = 'Not found';
    expect(calculateOperationGrade(d).compositeRisk).toBe('critical');
    expect(ids(d)).toEqual(['R-COUNT-needle-disagreed']);
  });

  it('raises a never event named without the yes/no answer', () => {
    const d = uneventful();
    d.safety.neverEventFlagged = '';
    d.safety.neverEventType = 'wrong site' as never;
    expect(ids(d)).toEqual(['R-NE-wrong-site']);
    expect(flags(d)).toContain('F-NEVER-EVENT');
  });

  it('grades any transfusion, conversion and step-up as high-risk', () => {
    const t = uneventful();
    t.safety.transfusionPlateletsUnits = 1;
    expect(ids(t)).toEqual(['R-TRANSFUSION-required']);
    const m = uneventful();
    m.safety.transfusionPrbcUnits = 4;
    expect(ids(m)).toEqual(['R-TRANSFUSION-massive']);
    expect(flags(m)).toEqual(['F-MASSIVE-TRANSFUSION']);
    const c = uneventful();
    c.safety.conversionToOpen = 'yes';
    expect(ids(c)).toEqual(['R-CONVERSION-TO-OPEN']);
    const s = uneventful();
    s.postOp.recoveryDestination = 'hdu';
    expect(ids(s)).toEqual(['R-UNPLANNED-STEP-UP']);
    s.postOp.preOpPlannedDestination = '';
    expect(flags(s)).toContain('F-UNPLANNED-ICU');
    for (const d of [t, m, c, s])
      expect(calculateOperationGrade(d).compositeRisk).toBe('high-risk');
  });

  it.each([
    ['cardiac-arrest', 'critical'],
    ['malignant-hyperthermia', 'critical'],
    ['failed-intubation', 'high-risk'],
    ['dental-injury', 'complicated']
  ])('grades the anaesthetic event %s as %s', (event, band) => {
    const d = uneventful();
    d.anaesthesia.anaestheticEvent = event as never;
    expect(calculateOperationGrade(d).compositeRisk).toBe(band);
  });

  it.each([
    [2, 'routine'],
    [3, 'complicated'],
    [4, 'high-risk'],
    [5, 'critical'],
    [6, 'critical']
  ])('grades ASA %i as %s', (asa, band) => {
    const d = uneventful();
    d.summary.asaPhysicalStatus = asa as never;
    expect(calculateOperationGrade(d).compositeRisk).toBe(band);
  });

  it('keeps the computed band beside a surgeon override', () => {
    const d = uneventful();
    d.safety.intraOpArrest = 'yes';
    d.summary.surgeonOverrideGrade = 'complicated';
    expect(calculateOperationGrade(d)).toMatchObject({
      compositeRisk: 'complicated',
      computedCompositeRisk: 'critical'
    });
  });
});
