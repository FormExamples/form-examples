// Factory helpers for building empty engine inputs.

function emptyDonor() {
  return {
    title: '', givenName: '', familyName: '', otherNamesUsed: '',
    birthDate: '', email: '', phone: '',
    postalAddressAsFullText: '', countryAsIso31661Alpha2: '', postcode: '',
    unitedKingdomNhsNumber: '', jurisdiction: '', preferredLanguage: '',
    capacityDeclared: '', capacityDeclaredAt: '',
  };
}

function emptyAttorney() {
  return {
    title: '', givenName: '', familyName: '', birthDate: '',
    email: '', phone: '',
    postalAddressAsFullText: '', countryAsIso31661Alpha2: '', postcode: '',
    relationshipToDonor: '', isBankrupt: '', capacityDeclared: '',
  };
}

function emptyReplacementAttorney() {
  return Object.assign(emptyAttorney(), { replacementTrigger: '' });
}

function emptyCertificateProvider() {
  return {
    title: '', givenName: '', familyName: '',
    email: '', phone: '',
    postalAddressAsFullText: '', countryAsIso31661Alpha2: '', postcode: '',
    route: '', profession: '', professionRegistrationNumber: '',
    yearsKnownDonor: null, relationshipToDonor: '',
    declaredNotFamily: '', declaredNotEmployee: '', declaredNotAttorney: '',
  };
}

function emptyPersonToNotify() {
  return {
    title: '', givenName: '', familyName: '',
    email: '', phone: '',
    postalAddressAsFullText: '', countryAsIso31661Alpha2: '', postcode: '',
    relationshipToDonor: '',
  };
}

function emptyRegistrationApplication() {
  return {
    applicantRole: '', applicantSignedAt: '',
    feeAmountPounds: 0, feeRemission: '', feeRemissionReason: '',
    submittedAt: '', submissionChannel: '',
  };
}

function emptyLpaApplication() {
  return {
    formVersion: 'LP1H-2024',
    jurisdiction: '',
    donor: emptyDonor(),
    attorneys: [],
    replacementAttorneys: [],
    certificateProvider: null,
    peopleToNotify: [],
    decisionRule: '',
    jointDecisionSet: '',
    lstChoice: '',
    lstDonorInitialled: '',
    preferences: [],
    instructions: [],
    signatures: [],
    registration: emptyRegistrationApplication(),
  };
}

export { emptyDonor, emptyAttorney, emptyReplacementAttorney, emptyCertificateProvider, emptyPersonToNotify, emptyRegistrationApplication, emptyLpaApplication };
