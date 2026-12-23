import type { OperationNote } from './types.js';

interface ScoredItem {
  label: string;
  unanswered: (d: OperationNote) => boolean;
}

/** Every question that can raise the composite band above routine. */
export const SCORED_ITEMS: ScoredItem[] = [
  { label: 'anaesthetic event', unanswered: (d) => d.anaesthesia.anaestheticEvent === '' },
  { label: 'swab count agreed', unanswered: (d) => d.safety.swabCountAgreed === '' },
  { label: 'needle count agreed', unanswered: (d) => d.safety.needleCountAgreed === '' },
  { label: 'instrument count agreed', unanswered: (d) => d.safety.instrumentCountAgreed === '' },
  { label: 'estimated blood loss', unanswered: (d) => d.safety.estimatedBloodLossMl === null },
  { label: 'red cell units', unanswered: (d) => d.safety.transfusionPrbcUnits === null },
  {
    label: 'massive haemorrhage protocol',
    unanswered: (d) => d.safety.massiveHaemorrhageProtocolActivated === ''
  },
  { label: 'intra-operative complication', unanswered: (d) => d.safety.intraOpComplication === '' },
  {
    label: 'Clavien–Dindo grade',
    unanswered: (d) =>
      d.safety.intraOpComplication === 'yes' &&
      (d.safety.clavienDindoGrade === '' || d.safety.clavienDindoGrade === '0')
  },
  { label: 'never event', unanswered: (d) => d.safety.neverEventFlagged === '' },
  { label: 'retained item', unanswered: (d) => d.safety.retainedItemSuspected === '' },
  { label: 'conversion to open', unanswered: (d) => d.safety.conversionToOpen === '' },
  { label: 'intra-operative arrest', unanswered: (d) => d.safety.intraOpArrest === '' },
  { label: 'planned destination', unanswered: (d) => d.postOp.preOpPlannedDestination === '' },
  { label: 'recovery destination', unanswered: (d) => d.postOp.recoveryDestination === '' },
  { label: 'ASA physical status', unanswered: (d) => d.summary.asaPhysicalStatus === null }
];

export function unansweredItems(d: OperationNote): string[] {
  return SCORED_ITEMS.filter((item) => item.unanswered(d)).map((item) => item.label);
}

/** The first eight names, then a count, so the text fits the stored description. */
export function listItems(items: string[]): string {
  const shown = items.slice(0, 8).join(', ');
  return items.length > 8 ? `${shown} and ${items.length - 8} more` : shown;
}
