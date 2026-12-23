import { describe, expect, it } from 'vitest';
import { createEmptyChecklist } from './factory.js';
import { computeSafetyFlags } from './flags.js';

describe('computeSafetyFlags', () => {
  it('returns no flags for a brand-new (untouched) checklist', () => {
    const c = createEmptyChecklist();
    expect(computeSafetyFlags(c)).toEqual([]);
  });

  it('flags F-IDENTITY-NOT-CONFIRMED once Sign In is started but item 1 is unanswered', () => {
    const c = createEmptyChecklist();
    c.signInSiteMarked = 'yes';
    const flags = computeSafetyFlags(c);
    expect(flags.map((f) => f.id)).toContain('F-IDENTITY-NOT-CONFIRMED');
  });

  it('does not flag F-IDENTITY-NOT-CONFIRMED once item 1 is yes', () => {
    const c = createEmptyChecklist();
    c.signInIdentitySiteProcedureConsent = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-IDENTITY-NOT-CONFIRMED');
  });

  it('flags F-SITE-NOT-MARKED when laterality is left and site marking is blank during Sign In', () => {
    const c = createEmptyChecklist();
    c.laterality = 'left';
    c.signInIdentitySiteProcedureConsent = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-SITE-NOT-MARKED');
  });

  it('does not flag F-SITE-NOT-MARKED when laterality is midline', () => {
    const c = createEmptyChecklist();
    c.laterality = 'midline';
    c.signInIdentitySiteProcedureConsent = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-SITE-NOT-MARKED');
  });

  it('does not flag F-SITE-NOT-MARKED when site_marked = not-applicable', () => {
    const c = createEmptyChecklist();
    c.laterality = 'left';
    c.signInIdentitySiteProcedureConsent = 'yes';
    c.signInSiteMarked = 'not-applicable';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-SITE-NOT-MARKED');
  });

  it('flags F-ANAESTHESIA-CHECK-INCOMPLETE when Sign In started but item 3 not yes', () => {
    const c = createEmptyChecklist();
    c.signInIdentitySiteProcedureConsent = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-ANAESTHESIA-CHECK-INCOMPLETE');
  });

  it('clears F-ANAESTHESIA-CHECK-INCOMPLETE when item 3 is yes', () => {
    const c = createEmptyChecklist();
    c.signInIdentitySiteProcedureConsent = 'yes';
    c.signInAnaesthesiaCheckComplete = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-ANAESTHESIA-CHECK-INCOMPLETE');
  });

  it('flags F-PULSE-OXIMETER-NOT-FUNCTIONING when Sign In started but item 4 not yes', () => {
    const c = createEmptyChecklist();
    c.signInIdentitySiteProcedureConsent = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-PULSE-OXIMETER-NOT-FUNCTIONING');
  });

  it('flags F-KNOWN-ALLERGY with detail when signInKnownAllergy = yes', () => {
    const c = createEmptyChecklist();
    c.signInKnownAllergy = 'yes';
    c.signInKnownAllergyDetail = 'Penicillin — anaphylaxis';
    const flag = computeSafetyFlags(c).find((f) => f.id === 'F-KNOWN-ALLERGY');
    expect(flag).toBeDefined();
    expect(flag?.priority).toBe('high');
    expect(flag?.message).toContain('Penicillin');
  });

  it('flags F-DIFFICULT-AIRWAY when difficult-airway answer is yes-equipment-available', () => {
    const c = createEmptyChecklist();
    c.signInDifficultAirwayAspirationRisk = 'yes-equipment-available';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-DIFFICULT-AIRWAY');
  });

  it('flags F-HIGH-BLOOD-LOSS-RISK when blood-loss answer is yes-two-ivs-and-fluids-planned', () => {
    const c = createEmptyChecklist();
    c.signInBloodLossRisk = 'yes-two-ivs-and-fluids-planned';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-HIGH-BLOOD-LOSS-RISK');
  });

  it('flags F-ANTIBIOTIC-PROPHYLAXIS-MISSED when Time Out started but item 3 not answered or NA', () => {
    const c = createEmptyChecklist();
    c.timeOutTeamIntroductionsConfirmed = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-ANTIBIOTIC-PROPHYLAXIS-MISSED');
  });

  it('does not flag F-ANTIBIOTIC-PROPHYLAXIS-MISSED when set to not-applicable', () => {
    const c = createEmptyChecklist();
    c.timeOutTeamIntroductionsConfirmed = 'yes';
    c.timeOutAntibioticProphylaxisWithin60Min = 'not-applicable';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-ANTIBIOTIC-PROPHYLAXIS-MISSED');
  });

  it('flags F-STERILITY-NOT-CONFIRMED when Time Out started but item 8 not yes', () => {
    const c = createEmptyChecklist();
    c.timeOutTeamIntroductionsConfirmed = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-STERILITY-NOT-CONFIRMED');
  });

  it('flags F-IMAGING-MISSING when Time Out started but item 10 not answered or NA', () => {
    const c = createEmptyChecklist();
    c.timeOutTeamIntroductionsConfirmed = 'yes';
    const flag = computeSafetyFlags(c).find((f) => f.id === 'F-IMAGING-MISSING');
    expect(flag).toBeDefined();
    expect(flag?.priority).toBe('medium');
  });

  it('does not flag F-IMAGING-MISSING when essential imaging is yes', () => {
    const c = createEmptyChecklist();
    c.timeOutTeamIntroductionsConfirmed = 'yes';
    c.timeOutEssentialImagingDisplayed = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-IMAGING-MISSING');
  });

  it('flags F-COUNT-DISCREPANCY when counts confirmed is no', () => {
    const c = createEmptyChecklist();
    c.signOutCountsConfirmed = 'no';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-COUNT-DISCREPANCY');
  });

  it('flags F-SPECIMEN-LABELLING-MISSED when specimens labelled is no', () => {
    const c = createEmptyChecklist();
    c.signOutSpecimensLabelled = 'no';
    expect(computeSafetyFlags(c).map((f) => f.id)).toContain('F-SPECIMEN-LABELLING-MISSED');
  });

  it('does not flag F-SPECIMEN-LABELLING-MISSED when specimens labelled is not-applicable', () => {
    const c = createEmptyChecklist();
    c.signOutSpecimensLabelled = 'not-applicable';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-SPECIMEN-LABELLING-MISSED');
  });

  it('flags F-EQUIPMENT-PROBLEM when free-text content is present', () => {
    const c = createEmptyChecklist();
    c.signOutEquipmentProblems = 'Diathermy pad failed mid-case';
    const flag = computeSafetyFlags(c).find((f) => f.id === 'F-EQUIPMENT-PROBLEM');
    expect(flag).toBeDefined();
    expect(flag?.priority).toBe('medium');
    expect(flag?.message).toContain('Diathermy pad');
  });

  it('does not flag F-EQUIPMENT-PROBLEM for whitespace-only content', () => {
    const c = createEmptyChecklist();
    c.signOutEquipmentProblems = '   ';
    expect(computeSafetyFlags(c).map((f) => f.id)).not.toContain('F-EQUIPMENT-PROBLEM');
  });

  it('accumulates multiple flags simultaneously', () => {
    const c = createEmptyChecklist();
    c.signInKnownAllergy = 'yes';
    c.signInKnownAllergyDetail = 'Latex';
    c.signInBloodLossRisk = 'yes-two-ivs-and-fluids-planned';
    c.signOutCountsConfirmed = 'no';
    const codes = computeSafetyFlags(c).map((f) => f.id);
    expect(codes).toContain('F-KNOWN-ALLERGY');
    expect(codes).toContain('F-HIGH-BLOOD-LOSS-RISK');
    expect(codes).toContain('F-COUNT-DISCREPANCY');
  });

  it('every flag returned has a non-empty message', () => {
    const c = createEmptyChecklist();
    c.signInKnownAllergy = 'yes';
    c.signInBloodLossRisk = 'yes-two-ivs-and-fluids-planned';
    c.signOutCountsConfirmed = 'no';
    for (const f of computeSafetyFlags(c)) {
      expect(f.message.length).toBeGreaterThan(0);
    }
  });

  it('gives an allergy without detail the same high priority', () => {
    const c = createEmptyChecklist();
    c.signInKnownAllergy = 'yes';
    c.signInKnownAllergyDetail = '  ';
    const flag = computeSafetyFlags(c).find((f) => f.id === 'F-KNOWN-ALLERGY');
    expect(flag?.priority).toBe('high');
    expect(flag?.category).toBe('allergy');
    expect(flag?.message).toBe('Patient has a known allergy (no detail recorded) (Sign In #5).');
  });

  it('waits for Sign In to start before flagging an unmarked site', () => {
    const c = createEmptyChecklist();
    c.laterality = 'left';
    expect(computeSafetyFlags(c)).toEqual([]);
  });

  it('counts a sign-off time as a started phase', () => {
    const c = createEmptyChecklist();
    c.signInCompletedAt = '2026-05-18T09:00:00Z';
    expect(computeSafetyFlags(c).map((f) => f.id)).toEqual([
      'F-IDENTITY-NOT-CONFIRMED',
      'F-ANAESTHESIA-CHECK-INCOMPLETE',
      'F-PULSE-OXIMETER-NOT-FUNCTIONING'
    ]);
  });

  it('flags the phases that were skipped once a later one starts, high first', () => {
    const c = createEmptyChecklist();
    c.signOutProcedureNameConfirmed = 'yes';
    expect(computeSafetyFlags(c).map((f) => f.id)).toEqual([
      'F-IDENTITY-NOT-CONFIRMED',
      'F-ANAESTHESIA-CHECK-INCOMPLETE',
      'F-PULSE-OXIMETER-NOT-FUNCTIONING',
      'F-ANTIBIOTIC-PROPHYLAXIS-MISSED',
      'F-STERILITY-NOT-CONFIRMED',
      'F-IMAGING-MISSING'
    ]);
  });
});
