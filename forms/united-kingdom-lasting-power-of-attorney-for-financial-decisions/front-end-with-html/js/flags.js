// Non-statutory warning flags for the UK LP1F validation engine.
//
// Faithful port of the SvelteKit validator's `flag-rules.ts`. The
// composite-risk algorithm (grader.js) sets compositeRisk to the worst flag
// priority when no statutory blocker has fired. Flag rule IDs and priorities
// are stable and identical across every front-end and the back-end.

function singleAttorneyNoReplacement(lpa) {
  if (lpa.attorneys.length !== 1) return null;
  if (lpa.replacementAttorneys.length > 0) return null;
  return {
    ruleId: 'SingleAttorneyNoReplacement',
    priority: 'moderate',
    citation: 'LP12 Guide part A4',
    fieldPath: 'replacementAttorneys',
    message:
      'Only one attorney is appointed and no replacement attorney is listed.',
    remediation:
      'The LPA will become useless if the single attorney loses capacity or is unable to act. Strongly recommended: add a replacement attorney in section 4.'
  };
}

function onlyWhenNoCapacitySelected(lpa) {
  if (lpa.whenAttorneysCanAct !== 'only_when_no_capacity') return null;
  return {
    ruleId: 'OnlyWhenNoCapacitySelected',
    priority: 'moderate',
    citation: 'LP12 Guide part A5',
    fieldPath: 'whenAttorneysCanAct',
    message: 'Attorneys can act only when the donor has no capacity.',
    remediation:
      'This option restricts the LPA to incapacity only and means attorneys cannot help with finances while you still have capacity. Banks and other organisations may also require evidence of incapacity each time. Consider "as soon as the LPA is registered".'
  };
}

function noPeopleToNotify(lpa) {
  if (lpa.peopleToNotify.length > 0) return null;
  return {
    ruleId: 'NoPeopleToNotify',
    priority: 'low',
    citation: 'LP12 Guide part A8',
    fieldPath: 'peopleToNotify',
    message: 'No people-to-notify are listed.',
    remediation:
      'People-to-notify give an external safeguarding check. Strongly recommended: list at least one trusted person who is not an attorney.'
  };
}

function instructionsLong(lpa) {
  if (lpa.instructionsText.length <= 500) return null;
  return {
    ruleId: 'InstructionsLong',
    priority: 'low',
    citation: 'LP12 Guide part A9',
    fieldPath: 'instructionsText',
    message: 'Instructions are longer than 500 characters.',
    remediation:
      'Long or complex instructions can be legally incorrect and may cause the OPG to reject the LPA. Consider redrafting with a solicitor, or moving content into "preferences" (which are non-binding guidance).'
  };
}

function preferencesEmpty(lpa) {
  if (lpa.preferencesText.trim() || lpa.instructionsText.trim()) return null;
  return {
    ruleId: 'PreferencesEmpty',
    priority: 'low',
    citation: 'LP12 Guide part A9',
    fieldPath: 'preferencesText',
    message: 'Both preferences and instructions are empty.',
    remediation:
      'Optional. The donor may want to leave non-binding preferences (e.g. "consult my children before selling the family home").'
  };
}

function attorneyEmailMissing(lpa) {
  const anyMissing = lpa.attorneys.some(
    (a) => !a.person.email.trim() && !a.person.isTrustCorporation
  );
  if (!anyMissing) return null;
  return {
    ruleId: 'AttorneyEmailMissing',
    priority: 'low',
    citation: 'LP1F section 2',
    fieldPath: 'attorneys[*].person.email',
    message: 'One or more attorneys have no email address.',
    remediation:
      'Optional. OPG can deal with attorneys by post; email speeds up later correspondence.'
  };
}

function emergencyContactMissing(lpa) {
  const r = lpa.registrationRecipient;
  if (r.prefersPost || r.prefersPhone || r.prefersEmail) return null;
  return {
    ruleId: 'EmergencyContactMissing',
    priority: 'low',
    citation: 'LP1F section 13',
    fieldPath: 'registrationRecipient',
    message: 'No preferred contact method selected.',
    remediation:
      'Optional. Set a contact preference so OPG knows how to reach the donor or applicant.'
  };
}

function reducedFeeWithoutLPA120A(lpa) {
  const app = lpa.registrationApplication;
  if (!app.reducedFeeRequested) return null;
  if (app.hasLpa120aEvidence) return null;
  return {
    ruleId: 'ReducedFeeWithoutLPA120A',
    priority: 'high',
    citation: 'OPG fee policy; LPA120A',
    fieldPath: 'registrationApplication.hasLpa120aEvidence',
    message: 'Reduced fee requested without LPA120A evidence.',
    remediation:
      'If you are asking for a reduced or waived fee, you must complete form LPA120A and attach evidence (bank statement, benefit letter, payslip). Without this the OPG will charge the full fee or return the form.'
  };
}

function overFourAttorneysFlag(lpa) {
  // Counterpart of the blocker; reported as a high flag during draft.
  if (lpa.attorneys.length <= 4) return null;
  const hasSheet1 = lpa.continuationSheets.some(
    (s) => s.kind === '1_additional_people'
  );
  if (hasSheet1) return null;
  return {
    ruleId: 'OverFourAttorneysNoContinuation',
    priority: 'high',
    citation: 'LPA Regs 2007 reg. 9(3) (approximate)',
    fieldPath: 'continuationSheets[kind=1_additional_people]',
    message: 'More than 4 attorneys but no LPC sheet 1 attached.',
    remediation:
      'LP1F only has space for 4 attorneys. Attach LPC continuation sheet 1 for the rest.'
  };
}

function requiredDeedDetailsIncomplete(lpa) {
  const missing = [];
  if (!String(lpa.donor.givenName || '').trim()) missing.push('donor given name');
  if (!String(lpa.donor.familyName || '').trim()) missing.push('donor family name');
  if (!lpa.donor.dateOfBirth) missing.push('donor date of birth');
  if (!lpa.decisionMode) missing.push('decision mode');
  if (!lpa.whenAttorneysCanAct) missing.push('when attorneys can act');
  const cp = lpa.certificateProvider;
  if (!cp) {
    missing.push('certificate provider');
  } else {
    if (!String(cp.person.givenName || '').trim()) missing.push('certificate provider given name');
    if (!String(cp.person.familyName || '').trim()) missing.push('certificate provider family name');
    if (!cp.person.dateOfBirth) missing.push('certificate provider date of birth');
    if (!cp.isOverEighteen) missing.push('certificate provider over-18 confirmation');
    if (!cp.readLpa) missing.push('certificate provider read-LPA confirmation');
    if (!cp.noRestrictionsOnActing) missing.push('certificate provider eligibility confirmation');
  }
  if (!lpa.legalRightsAcknowledged) missing.push('legal rights acknowledgement');
  if (lpa.status === 'submitted' || lpa.status === 'registered') {
    if (!lpa.registrationApplication.applicantKind) missing.push('registration applicant');
    if (!lpa.registrationApplication.paymentMethod) missing.push('registration payment method');
  }
  if (missing.length === 0) return null;
  return {
    ruleId: 'RequiredDeedDetailsIncomplete',
    priority: 'high',
    citation: 'MCA 2005 Sch. 1; LPA Regs 2007',
    fieldPath: 'donor',
    message: `Required LP1F deed details are incomplete: ${missing.join(', ')}.`,
    remediation:
      'Complete all required donor, attorney-authority, certificate-provider, and acknowledgement sections before signing or submitting the LPA.'
  };
}

const FLAG_RULES = [
  requiredDeedDetailsIncomplete,
  reducedFeeWithoutLPA120A,
  overFourAttorneysFlag,
  singleAttorneyNoReplacement,
  onlyWhenNoCapacitySelected,
  noPeopleToNotify,
  instructionsLong,
  preferencesEmpty,
  attorneyEmailMissing,
  emergencyContactMissing
];

function applyFlagRules(lpa) {
  const fired = [];
  for (const rule of FLAG_RULES) {
    const r = rule(lpa);
    if (r) fired.push(r);
  }
  return fired;
}

export { FLAG_RULES, applyFlagRules };
