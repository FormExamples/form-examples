import type { YesNo } from './types';

/** Imaging-decision label for display; a withheld decision (null) is "Incomplete". */
export function decisionLabel(indicated: boolean | null): string {
  if (indicated === null) return 'Incomplete';
  return indicated ? 'X-ray indicated' : 'X-ray not indicated';
}

/** Label for the derived unable-to-bear-weight state. */
export function weightBearingLabel(unable: boolean | null): string {
  if (unable === null) return 'Incomplete';
  return unable ? 'Yes' : 'No';
}

/** What the unable-to-bear-weight state rests on. */
export function weightBearingNote(unable: boolean | null): string {
  if (unable === null) return 'both weight-bearing questions are needed';
  return unable
    ? 'cannot take four steps both immediately and now — feeds both decisions'
    : 'able to take four steps at one or both times';
}

/** State of a region's zone-of-pain precondition. */
export function painGateLabel(zone: 'malleolar' | 'midfoot', pain: YesNo): string {
  if (pain === '') return `${zone}-zone pain not answered`;
  return pain === 'yes'
    ? `${zone}-zone pain present`
    : `no ${zone}-zone pain (precondition not met)`;
}

/** One line for the two decisions together. */
export function decisionSummaryLabel(ankle: boolean | null, foot: boolean | null): string {
  if (ankle && foot) return 'Ankle + foot X-ray';
  if (ankle) return foot === null ? 'Ankle X-ray; foot decision incomplete' : 'Ankle X-ray only';
  if (foot) return ankle === null ? 'Foot X-ray; ankle decision incomplete' : 'Foot X-ray only';
  if (ankle === null || foot === null) return 'Incomplete';
  return 'No X-ray indicated';
}

/** Recommended pathway for one region, as a bold lead and the text after it. */
export function pathwayText(
  region: 'ankle' | 'foot',
  indicated: boolean | null
): { lead: string; text: string } {
  const name = region === 'ankle' ? 'Ankle' : 'Foot';
  if (indicated === null) {
    return {
      lead: `${name} decision incomplete.`,
      text: 'A finding that could change this decision has not been answered. Do not read this as "not indicated"; record the missing findings listed in the flagged issues.'
    };
  }
  if (region === 'ankle') {
    return indicated
      ? {
          lead: 'Ankle X-ray indicated.',
          text: 'Malleolar-zone pain with malleolus tenderness or inability to bear weight — request an ankle radiograph series.'
        }
      : {
          lead: 'Ankle X-ray not indicated.',
          text: 'A clinically significant ankle fracture is unlikely — manage as a soft-tissue injury, safety-net, and review if not improving.'
        };
  }
  return indicated
    ? {
        lead: 'Foot X-ray indicated.',
        text: 'Midfoot-zone pain with fifth-metatarsal-base or navicular tenderness or inability to bear weight — request a foot radiograph series.'
      }
    : {
        lead: 'Foot X-ray not indicated.',
        text: 'A clinically significant midfoot fracture is unlikely — manage conservatively and safety-net.'
      };
}
