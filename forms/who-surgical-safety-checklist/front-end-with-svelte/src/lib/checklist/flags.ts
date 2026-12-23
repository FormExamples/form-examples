import type { SafetyFlag, WhoSurgicalSafetyChecklist } from './types.js';

/**
 * Compute the WHO Surgical Safety Checklist safety flags, as defined in
 * `index.md` "Safety flags" and `spec/index.md` §3. Mirrors the HTML front
 * end's `flags.js`.
 *
 * The confirmations can only be answered "yes" (or "not-applicable"), so a blank is
 * the only sign that one was missed. They are flagged once their phase has started.
 *
 * Pure function — no side effects, no I/O, no exceptions.
 */
export function computeSafetyFlags(c: WhoSurgicalSafetyChecklist): SafetyFlag[] {
  const flags: SafetyFlag[] = [];
  // A phase that was skipped has started if a later one has.
  const signOutStarted = hasAnySignOutAnswer(c);
  const timeOutStarted = signOutStarted || hasAnyTimeOutAnswer(c);
  const signInStarted = timeOutStarted || hasAnySignInAnswer(c);

  // ----- Sign In -----
  // Identity not confirmed — high
  if (c.signInIdentitySiteProcedureConsent !== 'yes' && signInStarted) {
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
  const lateralityRequiresMark = c.laterality === 'left' || c.laterality === 'right';
  if (c.signInSiteMarked === '' && lateralityRequiresMark && signInStarted) {
    flags.push({
      id: 'F-SITE-NOT-MARKED',
      priority: 'high',
      category: 'identification',
      message: 'Surgical site has not been marked on a lateralised procedure (Sign In #2).'
    });
  }

  // Anaesthesia machine and medication check incomplete — high
  if (c.signInAnaesthesiaCheckComplete !== 'yes' && signInStarted) {
    flags.push({
      id: 'F-ANAESTHESIA-CHECK-INCOMPLETE',
      priority: 'high',
      category: 'anaesthesia',
      message: 'Anaesthesia machine and medication check has not been confirmed (Sign In #3).'
    });
  }

  // Pulse oximeter not functioning — high
  if (c.signInPulseOximeterOnPatient !== 'yes' && signInStarted) {
    flags.push({
      id: 'F-PULSE-OXIMETER-NOT-FUNCTIONING',
      priority: 'high',
      category: 'monitoring',
      message: 'Pulse oximeter has not been confirmed on the patient and functioning (Sign In #4).'
    });
  }

  // Known allergy flagged — high
  if (c.signInKnownAllergy === 'yes') {
    const detail = c.signInKnownAllergyDetail.trim();
    flags.push({
      id: 'F-KNOWN-ALLERGY',
      priority: 'high',
      category: 'allergy',
      message: `Patient has a known allergy${detail ? ` — ${detail}` : ' (no detail recorded)'} (Sign In #5).`
    });
  }

  // Difficult airway / aspiration risk — high
  if (c.signInDifficultAirwayAspirationRisk === 'yes-equipment-available') {
    flags.push({
      id: 'F-DIFFICULT-AIRWAY',
      priority: 'high',
      category: 'airway',
      message:
        'Difficult airway or aspiration risk identified; assistance and equipment available (Sign In #6).'
    });
  }

  // High blood-loss risk — high
  if (c.signInBloodLossRisk === 'yes-two-ivs-and-fluids-planned') {
    flags.push({
      id: 'F-HIGH-BLOOD-LOSS-RISK',
      priority: 'high',
      category: 'blood-loss',
      message:
        'Risk of > 500 ml (or 7 ml/kg in children) blood loss; two IVs / central access and fluids planned (Sign In #7).'
    });
  }

  // ----- Time Out -----
  // Antibiotic prophylaxis missed — high
  if (
    c.timeOutAntibioticProphylaxisWithin60Min !== 'yes' &&
    c.timeOutAntibioticProphylaxisWithin60Min !== 'not-applicable' &&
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
  if (c.timeOutNursingSterilityConfirmed !== 'yes' && timeOutStarted) {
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
    c.timeOutEssentialImagingDisplayed !== 'yes' &&
    c.timeOutEssentialImagingDisplayed !== 'not-applicable' &&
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
  // Count discrepancy — high
  if (c.signOutCountsConfirmed === 'no') {
    flags.push({
      id: 'F-COUNT-DISCREPANCY',
      priority: 'high',
      category: 'counts',
      message: 'Instrument, sponge, or needle count discrepancy reported (Sign Out #2).'
    });
  }

  // Specimen labelling missed — high
  if (c.signOutSpecimensLabelled === 'no') {
    flags.push({
      id: 'F-SPECIMEN-LABELLING-MISSED',
      priority: 'high',
      category: 'specimen',
      message: 'Specimen labelling not confirmed read aloud (Sign Out #3).'
    });
  }

  // Equipment problem — medium
  if (c.signOutEquipmentProblems.trim() !== '') {
    flags.push({
      id: 'F-EQUIPMENT-PROBLEM',
      priority: 'medium',
      category: 'equipment',
      message: `Equipment problem recorded — ${c.signOutEquipmentProblems.trim()} (Sign Out #4).`
    });
  }

  // Sort: high (0) before medium (1) before low (2); preserve insertion
  // order within a priority.
  const rank = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => rank[a.priority] - rank[b.priority]);
  return flags;
}

function hasAnySignInAnswer(c: WhoSurgicalSafetyChecklist): boolean {
  return (
    c.signInIdentitySiteProcedureConsent !== '' ||
    c.signInSiteMarked !== '' ||
    c.signInAnaesthesiaCheckComplete !== '' ||
    c.signInPulseOximeterOnPatient !== '' ||
    c.signInKnownAllergy !== '' ||
    c.signInDifficultAirwayAspirationRisk !== '' ||
    c.signInBloodLossRisk !== '' ||
    c.signInCompletedAt !== ''
  );
}

function hasAnyTimeOutAnswer(c: WhoSurgicalSafetyChecklist): boolean {
  return (
    c.timeOutTeamIntroductionsConfirmed !== '' ||
    c.timeOutPatientProcedureIncisionConfirmed !== '' ||
    c.timeOutAntibioticProphylaxisWithin60Min !== '' ||
    c.timeOutSurgeonCriticalSteps.trim() !== '' ||
    c.timeOutSurgeonCaseDurationMinutes !== null ||
    c.timeOutSurgeonAnticipatedBloodLossMl !== null ||
    c.timeOutAnaesthetistPatientConcerns.trim() !== '' ||
    c.timeOutNursingSterilityConfirmed !== '' ||
    c.timeOutNursingEquipmentConcerns.trim() !== '' ||
    c.timeOutEssentialImagingDisplayed !== '' ||
    c.timeOutCompletedAt !== ''
  );
}

function hasAnySignOutAnswer(c: WhoSurgicalSafetyChecklist): boolean {
  return (
    c.signOutProcedureNameConfirmed !== '' ||
    c.signOutCountsConfirmed !== '' ||
    c.signOutSpecimensLabelled !== '' ||
    c.signOutEquipmentProblems.trim() !== '' ||
    c.signOutRecoveryConcerns.trim() !== '' ||
    c.signOutCompletedAt !== ''
  );
}
