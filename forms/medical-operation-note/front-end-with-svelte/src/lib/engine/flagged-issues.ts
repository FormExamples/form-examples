import type { AdditionalFlag, OperationNote } from './types.js';
import { anaestheticEvent } from './anaesthetic-event-rules.js';
import { isMassiveTransfusion } from './blood-loss-rules.js';
import { listItems, unansweredItems } from './completeness.js';
import { isUnplannedStepUp } from './context-rules.js';
import { countsAgreed } from './count-rules.js';
import { NEVER_EVENT_TYPES, neverEventDeclared, neverEventType } from './never-event-rules.js';

/** Safety flags, independent of the composite band. */
export function detectAdditionalFlags(data: OperationNote): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  // ---- Counts ----
  if (countsAgreed(data) === 'no') {
    flags.push({
      flagId: 'F-INCORRECT-COUNT',
      category: 'incorrect-count',
      priority: 'high',
      description: 'Swab / needle / instrument count discrepancy at sign-out',
      suggestedAction: 'Recount; perform intra-op imaging; do not close until resolved.'
    });
  }

  // ---- Retained foreign body ----
  if (data.safety.retainedItemSuspected === 'yes') {
    flags.push({
      flagId: 'F-RETAINED-ITEM',
      category: 'retained-foreign-body',
      priority: 'high',
      description: 'Retained foreign object suspected',
      suggestedAction: 'NHS England Never Event protocol; statutory notification within 48 h.'
    });
  }

  // ---- Never event ----
  if (neverEventDeclared(data)) {
    flags.push({
      flagId: 'F-NEVER-EVENT',
      category: 'never-event',
      priority: 'high',
      description: `Never-event candidate: ${NEVER_EVENT_TYPES[neverEventType(data)] ?? 'type not specified'}`,
      suggestedAction: 'StEIS reporting; Duty of Candour disclosure; root-cause analysis.'
    });
  }

  // ---- Unplanned ICU / HDU step-up ----
  if (isUnplannedStepUp(data)) {
    flags.push({
      flagId: 'F-UNPLANNED-ICU',
      category: 'unplanned-icu-admission',
      priority: 'high',
      description: `Recovery destination escalated from ${data.postOp.preOpPlannedDestination || 'no recorded plan'} to ${data.postOp.recoveryDestination}`,
      suggestedAction: 'Critical-care handover; document indication for escalation.'
    });
  }

  // ---- Massive haemorrhage ----
  const ebl = data.safety.estimatedBloodLossMl;
  if (ebl !== null && ebl > 1500) {
    flags.push({
      flagId: 'F-MASSIVE-HAEMORRHAGE',
      category: 'massive-haemorrhage',
      priority: 'high',
      description: `Estimated blood loss ${ebl} mL`,
      suggestedAction: 'Activate massive haemorrhage protocol; transfusion lab liaison.'
    });
  }

  // ---- Massive transfusion ----
  if (isMassiveTransfusion(data)) {
    flags.push({
      flagId: 'F-MASSIVE-TRANSFUSION',
      category: 'massive-transfusion',
      priority: 'high',
      description: `${data.safety.transfusionPrbcUnits ?? 'Unrecorded'} units PRBC transfused${data.safety.massiveHaemorrhageProtocolActivated === 'yes' ? '; MHP activated' : ''}`,
      suggestedAction: 'Post-op coagulation panel; transfusion reaction surveillance.'
    });
  }

  // ---- Conversion to open ----
  if (data.safety.conversionToOpen === 'yes') {
    flags.push({
      flagId: 'F-CONVERSION-TO-OPEN',
      category: 'conversion-to-open',
      priority: 'medium',
      description: 'Planned minimally-invasive case converted to open',
      suggestedAction: 'Document indication for conversion in operative findings.'
    });
  }

  // ---- Intra-operative arrest ----
  if (data.safety.intraOpArrest === 'yes') {
    flags.push({
      flagId: 'F-INTRA-OP-ARREST',
      category: 'intra-operative-arrest',
      priority: 'high',
      description: 'Cardiac or respiratory arrest in theatre',
      suggestedAction: 'NAP7 reporting; debrief; M&M presentation.'
    });
  }

  // ---- Anaesthetic incident ----
  const event = anaestheticEvent(data);
  if (event && event.band !== 'complicated') {
    flags.push({
      flagId: 'F-ANAESTHETIC-INCIDENT',
      category: 'anaesthetic-incident',
      priority: 'high',
      description: `Anaesthetic event: ${event.label}`,
      suggestedAction: 'Anaesthetist debrief; consider NAP / Datix report.'
    });
  }

  // ---- Implant registry pending ----
  const implantPlaced =
    data.materials.prostheticJoint === 'yes' ||
    data.materials.meshUsed === 'yes' ||
    data.materials.vascularGraft === 'yes' ||
    data.materials.implantLot.trim() !== '' ||
    data.materials.implantSerial.trim() !== '';
  if (implantPlaced && data.materials.registrySubmitted !== 'yes') {
    flags.push({
      flagId: 'F-IMPLANT-REGISTRY-PENDING',
      category: 'implant-registry-pending',
      priority: 'medium',
      description: 'Implant placed but registry submission not yet confirmed',
      suggestedAction: 'Submit to NJR / Breast & Cosmetic Implant Registry within 24 h.'
    });
  }

  // ---- Specimen labelling issue ----
  if (
    data.drains.specimensSent === 'yes' &&
    (data.drains.specimenLabel.trim() === '' ||
      data.drains.specimenContainer.trim() === '' ||
      data.drains.specimenDestination.trim() === '')
  ) {
    flags.push({
      flagId: 'F-SPECIMEN-LABELLING',
      category: 'specimen-labelling-issue',
      priority: 'medium',
      description: 'Specimen sent without complete labelling or chain-of-custody',
      suggestedAction: 'Re-label before specimen leaves theatre; document chain of custody.'
    });
  }

  // ---- Equipment / sterility ----
  if (data.safety.equipmentProblem === 'yes' || data.safety.sterilityBreach === 'yes') {
    flags.push({
      flagId: 'F-EQUIPMENT-PROBLEM',
      category: 'equipment-problem',
      priority: 'medium',
      description: 'Equipment failure or sterility breach reported',
      suggestedAction: 'Quarantine item; MHRA Yellow Card / Datix as appropriate.'
    });
  }

  // ---- Documentation gap ----
  const required: [string, string][] = [
    ['hospital', data.operation.hospital],
    ['lead surgeon', data.team.leadSurgeonName],
    ['procedure performed', data.diagnoses.procedurePerformed],
    ['final attestation', data.summary.finalAttestation]
  ];
  const gaps = required.filter(([, value]) => value.trim() === '').map(([name]) => name);
  if (gaps.length > 0) {
    flags.push({
      flagId: 'F-DOCUMENTATION-GAP',
      category: 'documentation-gap',
      priority: 'low',
      description: `Required field missing at sign-off: ${gaps.join(', ')}`,
      suggestedAction: 'Complete before electronic signature.'
    });
  }

  // ---- Scored questions left blank ----
  const missing = unansweredItems(data);
  if (missing.length > 0) {
    flags.push({
      flagId: 'F-INCOMPLETE',
      category: 'documentation-gap',
      priority: 'medium',
      description: `${missing.length} ${missing.length === 1 ? 'question' : 'questions'} that can raise the risk not answered: ${listItems(missing)}`,
      suggestedAction: 'Answer them before relying on the composite risk.'
    });
  }

  return flags;
}
