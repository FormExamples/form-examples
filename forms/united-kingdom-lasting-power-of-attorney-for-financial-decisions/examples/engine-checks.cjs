'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

module.exports = function check(engine) {
  const clean = personas[0].state;

  // Trigger every statutory blocker rule and high/low flag rule not covered by personas.
  {
    const d = clone(clean);
    d.signedDate = ''; // exercises todayIso() fallback
    d.donor.dateOfBirth = 'bad-date';
    const r0 = engine.validateLpa(d);
    assert.equal(r0.validityBand, 'submitted');
  }

  // DonorMustHaveCapacity (submitted with no donor signature) + DonorCannotSignWithoutContinuationSheet3
  // + AttorneyUnderEighteen + AttorneyBankruptOrDRO + TrustCorporationMissingContinuationSheet4
  // + OverFourAttorneysNoContinuation + MixedDecisionWithoutContinuationSheet
  // + CertificateProviderIsAttorney (via name+dob) + CertificateProviderRelatedToAttorney
  // + CertificateProviderIsCareHomeOwner + WitnessIsDonor + AttorneyWitnessIsDonor
  // + PeopleToNotifyExceedsFive + PersonToNotifyIsAttorney + SigningOrderViolation (attorney < cp)
  // + InstructionsLong + ReducedFeeWithoutLPA120A + RequiredDeedDetailsIncomplete (cp null + missing fields).
  {
    const d = clone(clean);
    d.status = 'submitted';
    d.signatures = [
      {
        id: 'sig-on-behalf',
        signatoryPersonId: d.donor.id,
        role: 'signing_on_behalf_of_donor',
        lp1fSection: 9,
        signatureBlobPath: '',
        signedOn: '2026-08-05',
        signedOnBehalfFullName: 'Helper',
        isWitnessed: true,
        witness: null
      },
      {
        id: 'sig-cp',
        signatoryPersonId: d.certificateProvider.person.id,
        role: 'certificate_provider',
        lp1fSection: 10,
        signatureBlobPath: '',
        signedOn: '2026-08-05',
        signedOnBehalfFullName: '',
        isWitnessed: false,
        witness: null
      },
      {
        id: 'sig-att',
        signatoryPersonId: d.attorneys[0].person.id,
        role: 'attorney',
        lp1fSection: 11,
        signatureBlobPath: '',
        signedOn: '2026-08-01', // earlier than cp -> SigningOrderViolation
        signedOnBehalfFullName: '',
        isWitnessed: true,
        witness: {
          person: clone(d.donor), // AttorneyWitnessIsDonor
          witnessSignatureBlobPath: '',
          witnessedOn: '2026-08-01'
        }
      }
    ];
    d.decisionMode = 'mixed';
    d.decisionModeMixedText = '';
    const minorAtt = clone(d.attorneys[0]);
    minorAtt.ordinal = 2;
    minorAtt.person.id = 'att-2';
    minorAtt.person.dateOfBirth = '2012-01-01';
    minorAtt.person.isBankrupt = true;
    const trustAtt = clone(d.attorneys[0]);
    trustAtt.ordinal = 3;
    trustAtt.person.id = 'att-3';
    trustAtt.person.isTrustCorporation = true;
    const att4 = clone(d.attorneys[0]);
    att4.ordinal = 4;
    att4.person.id = 'att-4';
    const att5 = clone(d.attorneys[0]);
    att5.ordinal = 5;
    att5.person.id = 'att-5';
    d.attorneys.push(minorAtt, trustAtt, att4, att5);

    // Match certificate provider to attorney via name+dob (no matching id)
    d.certificateProvider.person.id = '';
    d.certificateProvider.person.givenName = d.attorneys[0].person.givenName;
    d.certificateProvider.person.familyName = d.attorneys[0].person.familyName;
    d.certificateProvider.person.dateOfBirth = d.attorneys[0].person.dateOfBirth;
    d.certificateProvider.isRelatedToDonorOrAttorney = true;
    d.certificateProvider.isCareHomeOwnerOrEmployee = true;

    // 6 people to notify, one matching an attorney
    d.peopleToNotify = [];
    for (let i = 1; i <= 6; i++) {
      const ptn = clone(d.attorneys[0].person);
      ptn.id = i === 1 ? d.attorneys[0].person.id : `ptn-${i}`;
      d.peopleToNotify.push({ person: ptn, ordinal: i });
    }
    d.instructionsText = 'x'.repeat(505);
    d.registrationApplication.reducedFeeRequested = true;
    d.registrationApplication.hasLpa120aEvidence = false;

    const r = engine.validateLpa(d);
    assert.equal(r.compositeRisk, 'critical');
    const ruleIds = r.firedRules.map((x) => x.ruleId);
    for (const expected of [
      'DonorMustHaveCapacity',
      'DonorCannotSignWithoutContinuationSheet3',
      'AttorneyUnderEighteen',
      'AttorneyBankruptOrDRO',
      'TrustCorporationMissingContinuationSheet4',
      'OverFourAttorneysNoContinuation',
      'MixedDecisionWithoutContinuationSheet',
      'CertificateProviderIsAttorney',
      'CertificateProviderRelatedToAttorney',
      'CertificateProviderIsCareHomeOwner',
      'AttorneyWitnessIsDonor',
      'PeopleToNotifyExceedsFive',
      'PersonToNotifyIsAttorney',
      'SigningOrderViolation'
    ]) {
      assert.ok(ruleIds.includes(expected), `missing blocker ${expected}`);
    }
    const flagIds = r.additionalFlags.map((x) => x.ruleId);
    for (const expected of [
      'ReducedFeeWithoutLPA120A',
      'OverFourAttorneysNoContinuation',
      'InstructionsLong'
    ]) {
      assert.ok(flagIds.includes(expected), `missing flag ${expected}`);
    }
  }

  // WitnessIsDonor, WitnessIsAttorney, RegistrationApplicantInvalid (jointly attorneys not all signed)
  // and validity bands: registered, rejected, ready_for_registration, fully_signed, draft.
  {
    const d = clone(clean);
    d.status = 'registered';
    d.signatures[0].witness.person = clone(d.donor);
    const r = engine.validateLpa(d);
    assert.equal(r.validityBand, 'registered');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'WitnessIsDonor'));
  }
  {
    const d = clone(clean);
    d.status = 'rejected';
    d.signatures[0].witness.person = clone(d.attorneys[0].person);
    d.decisionMode = 'jointly';
    d.registrationApplication.applicantKind = 'attorneys';
    d.signatures = d.signatures.filter((s) => s.role !== 'applicant');
    const r = engine.validateLpa(d);
    assert.equal(r.validityBand, 'rejected');
    assert.ok(r.firedRules.some((x) => x.ruleId === 'WitnessIsAttorney'));
    assert.ok(r.firedRules.some((x) => x.ruleId === 'RegistrationApplicantInvalid'));
  }
  {
    const d = clone(clean);
    d.status = '';
    const r1 = engine.validateLpa(d);
    assert.equal(r1.validityBand, 'ready_for_registration');

    d.signatures = d.signatures.filter((s) => s.role !== 'applicant');
    const r2 = engine.validateLpa(d);
    assert.equal(r2.validityBand, 'fully_signed');
  }
  {
    // High risk when required deed details missing (cp null, blank donor name, etc.) without blockers.
    const d = clone(clean);
    d.certificateProvider = null;
    d.donor.givenName = '';
    d.donor.familyName = '';
    d.donor.dateOfBirth = '';
    d.decisionMode = '';
    d.whenAttorneysCanAct = '';
    d.legalRightsAcknowledged = false;
    d.registrationApplication.applicantKind = '';
    d.registrationApplication.paymentMethod = '';
    const r = engine.validateLpa(d);
    assert.equal(r.compositeRisk, 'high');
    assert.ok(r.additionalFlags.some((f) => f.ruleId === 'RequiredDeedDetailsIncomplete'));
  }
  {
    // Blank certificate provider sub-fields trigger RequiredDeedDetailsIncomplete -> high.
    const d = clone(clean);
    d.certificateProvider.person.givenName = '';
    d.certificateProvider.person.familyName = '';
    d.certificateProvider.person.dateOfBirth = '';
    d.certificateProvider.isOverEighteen = false;
    d.certificateProvider.readLpa = false;
    d.certificateProvider.noRestrictionsOnActing = false;
    const r = engine.validateLpa(d);
    assert.equal(r.compositeRisk, 'high');
    assert.ok(r.additionalFlags.some((f) => f.ruleId === 'RequiredDeedDetailsIncomplete'));
  }

  // Cover continuation-sheet pass branches (sheets 1, 2, 3, 4), attorney-applicant with jointly_and_severally,
  // birthday-after-reference-date in ageOnDate, and personIsPopulated helper.
  {
    const d = clone(clean);
    d.donor.dateOfBirth = '1955-12-31';
    d.decisionMode = 'mixed';
    d.decisionModeMixedText = 'Selling the house is joint.';
    d.registrationApplication.applicantKind = 'attorneys';
    d.signatures.push({
      id: 'sig-on-behalf-ok',
      signatoryPersonId: d.donor.id,
      role: 'signing_on_behalf_of_donor',
      lp1fSection: 9,
      signatureBlobPath: '',
      signedOn: '2026-08-01',
      signedOnBehalfFullName: 'Helper',
      isWitnessed: true,
      witness: null
    });
    for (let i = 2; i <= 5; i++) {
      const a = clone(d.attorneys[0]);
      a.ordinal = i;
      a.person.id = `att-ok-${i}`;
      if (i === 5) a.person.isTrustCorporation = true;
      d.attorneys.push(a);
    }
    d.continuationSheets = [
      { kind: '1_additional_people' },
      { kind: '2_additional_information' },
      { kind: '3_donor_cannot_sign' },
      { kind: '4_trust_corporation' }
    ];
    const r = engine.validateLpa(d);
    assert.equal(r.firedRules.length, 0);
    assert.equal(r.compositeRisk, 'low');
  }
  if (typeof engine.personIsPopulated === 'function') {
    assert.equal(engine.personIsPopulated(null), false);
    assert.equal(engine.personIsPopulated(clean.donor), true);
  }
};
