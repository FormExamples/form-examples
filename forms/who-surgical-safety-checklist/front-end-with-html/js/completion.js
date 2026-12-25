/**
 * Derive the overall checklist `status` from the answered fields.
 * Returns one of: 'not-started' | 'sign-in-complete' | 'time-out-complete' |
 * 'completed' | 'abandoned'. The phases count in order, so that a missed phase
 * is not hidden by a later sign-off (spec §3).
 */
function deriveStatus(c) {
  if (c.summary.abandonedReason && c.summary.abandonedReason.trim() !== '') {
    return 'abandoned';
  }
  const signInDone = isSignInComplete(c);
  const timeOutDone = isTimeOutComplete(c);
  const signOutDone = isSignOutComplete(c);
  if (signInDone && timeOutDone && signOutDone) return 'completed';
  if (signInDone && timeOutDone) return 'time-out-complete';
  if (signInDone) return 'sign-in-complete';
  return 'not-started';
}

function isSignInComplete(c) {
  const s = c.signIn;
  // Every required item answered, plus coordinator sign-off.
  return (
    s.identitySiteProcedureConsent === 'yes' &&
    s.siteMarked !== '' &&
    s.anaesthesiaCheckComplete === 'yes' &&
    s.pulseOximeterOnPatient === 'yes' &&
    s.knownAllergy !== '' &&
    s.difficultAirwayAspirationRisk !== '' &&
    s.bloodLossRisk !== '' &&
    s.coordinatorName.trim() !== '' &&
    s.completedAt !== ''
  );
}

function isTimeOutComplete(c) {
  const t = c.timeOut;
  return (
    t.teamIntroductionsConfirmed === 'yes' &&
    t.patientProcedureIncisionConfirmed === 'yes' &&
    t.antibioticProphylaxisWithin60Min !== '' &&
    t.nursingSterilityConfirmed === 'yes' &&
    t.essentialImagingDisplayed !== '' &&
    t.coordinatorName.trim() !== '' &&
    t.completedAt !== ''
  );
}

function isSignOutComplete(c) {
  const o = c.signOut;
  return (
    o.procedureNameConfirmed === 'yes' &&
    o.countsConfirmed !== '' &&
    o.specimensLabelled !== '' &&
    o.coordinatorName.trim() !== '' &&
    o.completedAt !== ''
  );
}

export { deriveStatus, isSignInComplete, isTimeOutComplete, isSignOutComplete };
