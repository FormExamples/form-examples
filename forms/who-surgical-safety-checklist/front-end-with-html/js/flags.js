// Safety-flag computation for the WHO Surgical Safety Checklist.
// Mirrors the table in index.md "Safety flags".
//
// Each flag has:
//   id        — stable identifier
//   priority  — 'high' | 'medium' | 'low'
//   category  — 'identification' | 'anaesthesia' | 'monitoring' | 'allergy' |
//               'airway' | 'blood-loss' | 'infection' | 'sterility' |
//               'imaging' | 'counts' | 'specimen' | 'equipment'
//   message   — human-readable description
//
// The confirmations can only be answered "yes" (or "not-applicable"), so a blank is the
// only sign that one was missed. They are flagged once their phase has started.

/**
 * Compute the full list of safety flags for a given checklist state.
 * Returns an array sorted high → medium → low.
 */
function computeFlags(c) {
  const flags = [];
  // A phase that was skipped has started if a later one has.
  const signOutStarted = hasAnySignOutAnswer(c.signOut);
  const timeOutStarted = signOutStarted || hasAnyTimeOutAnswer(c.timeOut);
  const signInStarted = timeOutStarted || hasAnySignInAnswer(c.signIn);

  // ----- Sign In -----
  const s = c.signIn;
  const cd = c.caseDetails;

  // Identity not confirmed — high
  if (s.identitySiteProcedureConsent !== 'yes' && signInStarted) {
    flags.push({
      id: 'F-IDENTITY-NOT-CONFIRMED',
      priority: 'high',
      category: 'identification',
      message:
        'Patient identity, site, procedure, and consent have not been confirmed (Sign In #1).'
    });
  }

  // Site not marked — high, only when laterality is left/right
  // (not bilateral / midline / na). Spec: index.md "Safety flags" row 2.
  const lateralityRequiresMark =
    cd.laterality === 'left' || cd.laterality === 'right';
  if (s.siteMarked === '' && lateralityRequiresMark && signInStarted) {
    flags.push({
      id: 'F-SITE-NOT-MARKED',
      priority: 'high',
      category: 'identification',
      message:
        'Surgical site has not been marked on a lateralised procedure (Sign In #2).'
    });
  }

  // Anaesthesia machine and medication check incomplete — high
  if (s.anaesthesiaCheckComplete !== 'yes' && signInStarted) {
    flags.push({
      id: 'F-ANAESTHESIA-CHECK-INCOMPLETE',
      priority: 'high',
      category: 'anaesthesia',
      message:
        'Anaesthesia machine and medication check has not been confirmed (Sign In #3).'
    });
  }

  // Pulse oximeter not functioning — high
  if (s.pulseOximeterOnPatient !== 'yes' && signInStarted) {
    flags.push({
      id: 'F-PULSE-OXIMETER-NOT-FUNCTIONING',
      priority: 'high',
      category: 'monitoring',
      message:
        'Pulse oximeter has not been confirmed on the patient and functioning (Sign In #4).'
    });
  }

  // Known allergy flagged — high
  if (s.knownAllergy === 'yes') {
    const detail = (s.knownAllergyDetail || '').trim();
    flags.push({
      id: 'F-KNOWN-ALLERGY',
      priority: 'high',
      category: 'allergy',
      message:
        'Patient has a known allergy' +
        (detail ? ` — ${detail}` : ' (no detail recorded)') +
        ' (Sign In #5).'
    });
  }

  // Difficult airway / aspiration risk — high
  if (s.difficultAirwayAspirationRisk === 'yes-equipment-available') {
    flags.push({
      id: 'F-DIFFICULT-AIRWAY',
      priority: 'high',
      category: 'airway',
      message:
        'Difficult airway or aspiration risk identified; assistance and equipment available (Sign In #6).'
    });
  }

  // High blood-loss risk — high
  if (s.bloodLossRisk === 'yes-two-ivs-and-fluids-planned') {
    flags.push({
      id: 'F-HIGH-BLOOD-LOSS-RISK',
      priority: 'high',
      category: 'blood-loss',
      message:
        'Risk of > 500 ml (or 7 ml/kg in children) blood loss; two IVs / central access and fluids planned (Sign In #7).'
    });
  }

  // ----- Time Out -----
  const t = c.timeOut;

  // Antibiotic prophylaxis missed — high
  if (
    t.antibioticProphylaxisWithin60Min !== 'yes' &&
    t.antibioticProphylaxisWithin60Min !== 'not-applicable' &&
    timeOutStarted
  ) {
    flags.push({
      id: 'F-ANTIBIOTIC-PROPHYLAXIS-MISSED',
      priority: 'high',
      category: 'infection',
      message:
        'Antibiotic prophylaxis within 60 minutes is not confirmed and not-applicable was not selected (Time Out #3).'
    });
  }

  // Sterility not confirmed — high
  if (t.nursingSterilityConfirmed !== 'yes' && timeOutStarted) {
    flags.push({
      id: 'F-STERILITY-NOT-CONFIRMED',
      priority: 'high',
      category: 'sterility',
      message:
        'Nursing sterility (including indicator results) has not been confirmed (Time Out #8).'
    });
  }

  // Imaging missing — medium
  if (
    t.essentialImagingDisplayed !== 'yes' &&
    t.essentialImagingDisplayed !== 'not-applicable' &&
    timeOutStarted
  ) {
    flags.push({
      id: 'F-IMAGING-MISSING',
      priority: 'medium',
      category: 'imaging',
      message:
        'Essential imaging is not confirmed displayed and not-applicable was not selected (Time Out #10).'
    });
  }

  // ----- Sign Out -----
  const o = c.signOut;

  // Count discrepancy — high
  if (o.countsConfirmed === 'no') {
    flags.push({
      id: 'F-COUNT-DISCREPANCY',
      priority: 'high',
      category: 'counts',
      message:
        'Instrument, sponge, or needle count discrepancy reported (Sign Out #2).'
    });
  }

  // Specimen labelling missed — high
  if (o.specimensLabelled === 'no') {
    flags.push({
      id: 'F-SPECIMEN-LABELLING-MISSED',
      priority: 'high',
      category: 'specimen',
      message:
        'Specimen labelling not confirmed read aloud (Sign Out #3).'
    });
  }

  // Equipment problem — medium
  if (o.equipmentProblems && o.equipmentProblems.trim() !== '') {
    flags.push({
      id: 'F-EQUIPMENT-PROBLEM',
      priority: 'medium',
      category: 'equipment',
      message:
        'Equipment problem recorded — ' + o.equipmentProblems.trim() +
        ' (Sign Out #4).'
    });
  }

  // Sort: high (0) before medium (1) before low (2); preserve insertion
  // order within a priority.
  const rank = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => rank[a.priority] - rank[b.priority]);
  return flags;
}

function hasAnySignInAnswer(s) {
  return (
    s.identitySiteProcedureConsent !== '' ||
    s.siteMarked !== '' ||
    s.anaesthesiaCheckComplete !== '' ||
    s.pulseOximeterOnPatient !== '' ||
    s.knownAllergy !== '' ||
    s.difficultAirwayAspirationRisk !== '' ||
    s.bloodLossRisk !== '' ||
    s.completedAt !== ''
  );
}

function hasAnyTimeOutAnswer(t) {
  return (
    t.teamIntroductionsConfirmed !== '' ||
    t.patientProcedureIncisionConfirmed !== '' ||
    t.antibioticProphylaxisWithin60Min !== '' ||
    t.surgeonCriticalSteps.trim() !== '' ||
    t.surgeonCaseDurationMinutes !== null ||
    t.surgeonAnticipatedBloodLossMl !== null ||
    t.anaesthetistPatientConcerns.trim() !== '' ||
    t.nursingSterilityConfirmed !== '' ||
    t.nursingEquipmentConcerns.trim() !== '' ||
    t.essentialImagingDisplayed !== '' ||
    t.completedAt !== ''
  );
}

function hasAnySignOutAnswer(o) {
  return (
    o.procedureNameConfirmed !== '' ||
    o.countsConfirmed !== '' ||
    o.specimensLabelled !== '' ||
    o.equipmentProblems.trim() !== '' ||
    o.recoveryConcerns.trim() !== '' ||
    o.completedAt !== ''
  );
}

export { computeFlags };
