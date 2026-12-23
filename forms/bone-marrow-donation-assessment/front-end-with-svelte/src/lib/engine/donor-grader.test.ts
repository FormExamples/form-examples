import { describe, it, expect } from 'vitest';
import { SCORED_ITEMS } from './completeness.js';
import { gradeDonor } from './donor-grader.js';
import { createDefaultAssessment } from './factory.js';
import type { AssessmentData } from './types.js';

/** A healthy, fully matched donor with every scored answer given. */
function ideal(): AssessmentData {
  const d = createDefaultAssessment();
  d.demographics.dateOfBirth = '1995-05-15';
  Object.assign(d.donorRegistrationHlaTyping, {
    hlaMatchLevel: '10-of-10',
    crossmatchResult: 'negative'
  });
  for (const key of Object.keys(d.medicalHistory)) {
    if (key.startsWith('has')) Object.assign(d.medicalHistory, { [key]: 'no' });
  }
  Object.assign(d.physicalExamination, {
    generalAppearance: 'well',
    cardiovascularExamination: 'normal',
    respiratoryExamination: 'normal',
    oxygenSaturation: 99,
    posteriorIliacCrestAssessment: 'suitable'
  });
  Object.assign(d.haematologicalAssessment, {
    haemoglobin: 14,
    plateletCount: 250,
    coagulationScreen: 'normal',
    liverFunction: 'normal',
    creatinine: 70
  });
  Object.assign(d.infectiousDiseaseScreening, {
    hivStatus: 'negative',
    hepatitisBSurfaceAntigen: 'negative',
    hepatitisBCoreAntibody: 'negative',
    hepatitisCAbntibody: 'negative',
    htlvStatus: 'negative',
    syphilisScreen: 'negative',
    tuberculosisScreen: 'negative',
    recentInfection: 'no'
  });
  Object.assign(d.anaestheticAssessment, {
    asaGrade: 'I',
    previousAnaesthetic: 'no',
    mallampatiScore: 'I',
    familyAnaestheticProblems: 'no'
  });
  Object.assign(d.collectionMethodAssessment, {
    finalCollectionMethod: 'pbsc',
    gcsfEligible: 'yes',
    venousAccessSuitableForApheresis: 'yes',
    centralLineRequired: 'no'
  });
  Object.assign(d.psychologicalReadiness, {
    understandsProcedure: 'yes',
    understandsRisks: 'yes',
    voluntaryDecision: 'yes',
    coercionConcerns: 'no',
    anxietyAboutProcedure: 'none',
    willingToProceed: 'yes'
  });
  return d;
}

describe('gradeDonor', () => {
  it('calls a fully assessed, healthy, matched donor suitable', () => {
    expect(gradeDonor(ideal())).toMatchObject({
      eligibility: 'suitable',
      suggestedEligibility: 'suitable',
      overallRisk: 'low',
      provisional: false,
      missingItems: [],
      additionalFlags: []
    });
  });

  it('withholds the band on a blank form', () => {
    const g = gradeDonor(createDefaultAssessment());
    expect(g).toMatchObject({ eligibility: '', suggestedEligibility: '', overallRisk: '' });
    expect(g.missingItems).toHaveLength(SCORED_ITEMS.length);
    expect(g.additionalFlags.map((f) => f.id)).toEqual(['FLAG-INCOMPLETE']);
  });

  it('does not call a donor suitable while one screen is pending', () => {
    const d = ideal();
    d.infectiousDiseaseScreening.hivStatus = 'pending';
    expect(gradeDonor(d)).toMatchObject({
      eligibility: '',
      overallRisk: '',
      missingItems: ['HIV']
    });
  });

  it('shows a raised risk at once, as provisional', () => {
    const d = createDefaultAssessment();
    d.donorRegistrationHlaTyping.hlaMatchLevel = '9-of-10';
    expect(gradeDonor(d)).toMatchObject({
      eligibility: 'conditionally-suitable',
      overallRisk: 'moderate',
      provisional: true
    });
    d.infectiousDiseaseScreening.hivStatus = 'positive';
    expect(gradeDonor(d)).toMatchObject({
      eligibility: 'unsuitable',
      overallRisk: 'critical',
      provisional: false
    });
  });

  // Directive 2006/17/EC, Annex II: anti-HBc positive with HBsAg negative needs a risk assessment
  it('does not pass a donor with hepatitis B core antibody', () => {
    const d = ideal();
    d.infectiousDiseaseScreening.hepatitisBCoreAntibody = 'positive';
    const g = gradeDonor(d);
    expect(g).toMatchObject({ eligibility: 'conditionally-suitable', overallRisk: 'high' });
    expect(g.firedRules.map((r) => r.id)).toContain('ID-008');
    expect(g.additionalFlags.map((f) => f.id)).toContain('FLAG-ID-HBCAB');
  });

  it("keeps the assessor's decision and flags one less cautious than the findings", () => {
    const d = ideal();
    d.consentEligibility.eligibilityDecision = 'unsuitable';
    expect(gradeDonor(d)).toMatchObject({
      eligibility: 'unsuitable',
      suggestedEligibility: 'suitable'
    });
    d.consentEligibility.eligibilityDecision = 'suitable';
    d.infectiousDiseaseScreening.hivStatus = 'positive';
    const g = gradeDonor(d);
    expect(g).toMatchObject({ eligibility: 'suitable', suggestedEligibility: 'unsuitable' });
    expect(g.additionalFlags[0]).toMatchObject({ id: 'FLAG-CE-005', priority: 'high' });
  });

  it('rules out a donor whose decision is not voluntary', () => {
    const d = ideal();
    d.psychologicalReadiness.voluntaryDecision = 'no';
    const g = gradeDonor(d);
    expect(g.eligibility).toBe('unsuitable');
    expect(g.additionalFlags.map((f) => f.id)).toContain('FLAG-PS-008');
  });

  it('shows only a final collection method', () => {
    const d = ideal();
    d.collectionMethodAssessment.finalCollectionMethod = '';
    d.collectionMethodAssessment.preferredMethod = 'bone-marrow';
    expect(gradeDonor(d).collectionMethod).toBe('');
  });
});
