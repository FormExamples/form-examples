import type { DMFTAssessment, DMFTCategory, DMFTScore } from './types';

/** Calculate age from date of birth string. */
export function calculateAge(dob: string): number | null {
  if (!dob) return null;
  const birth = new Date(dob);
  if (isNaN(birth.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

/** DMFT category label for display. */
export function dmftCategoryLabel(category: DMFTCategory): string {
  switch (category) {
    case 'caries-free':
      return 'Caries-Free (DMFT 0)';
    case 'very-low':
      return 'Very Low (DMFT 1-5)';
    case 'low':
      return 'Low (DMFT 6-10)';
    case 'moderate':
      return 'Moderate (DMFT 11-15)';
    case 'high':
      return 'High (DMFT 16-20)';
    case 'very-high':
      return 'Very High (DMFT 21+)';
    default:
      return `DMFT: ${category}`;
  }
}

/** Short label of a rule's or group's level. */
export function dmftShortLabel(category: DMFTCategory): string {
  switch (category) {
    case 'caries-free':
      return 'Caries-Free';
    case 'very-low':
      return 'Very Low';
    case 'low':
      return 'Low';
    case 'moderate':
      return 'Moderate';
    case 'high':
      return 'High';
    case 'very-high':
      return 'Very High';
  }
}

/** Teeth counted: the permanent teeth without the third molars. */
export const DMFT_MAX = 28;

/** Caries-experience group for a DMFT total. The groups are this form's own. */
export function getDMFTCategory(score: number): DMFTCategory {
  if (score === 0) return 'caries-free';
  if (score <= 5) return 'very-low';
  if (score <= 10) return 'low';
  if (score <= 15) return 'moderate';
  if (score <= 20) return 'high';
  return 'very-high';
}

/**
 * Score the three DMFT counts. The total is `null` until all three are entered,
 * and when they add up to more teeth than are counted. A blank count can only
 * raise the total, so while one is blank the two lowest groups are withheld
 * (`''`) and a higher group is provisional.
 */
export function scoreDMFT(dmft: DMFTAssessment): DMFTScore {
  const counts = [dmft.decayedTeeth, dmft.missingTeeth, dmft.filledTeeth];
  const complete = counts.every((n) => n !== null && n !== undefined);
  const enteredTotal = counts.reduce<number>((sum, n) => sum + (n ?? 0), 0);
  const inRange = enteredTotal <= DMFT_MAX;
  const group = getDMFTCategory(enteredTotal);
  const reassuring = group === 'caries-free' || group === 'very-low';
  const dmftCategory = !inRange || (!complete && reassuring) ? '' : group;
  return {
    dmftScore: complete && inRange ? enteredTotal : null,
    enteredTotal,
    dmftCategory,
    provisional: !complete && dmftCategory !== ''
  };
}

/** The DMFT total as shown to the reader. */
export function dmftScoreText(
  result: Pick<DMFTScore, 'dmftScore' | 'enteredTotal' | 'provisional'>
): string {
  if (result.dmftScore !== null) return String(result.dmftScore);
  return result.provisional ? `At least ${result.enteredTotal}` : 'No total';
}

/** The caries-experience group as shown to the reader. */
export function dmftCategoryText(category: DMFTCategory | '', provisional: boolean): string {
  if (category === '') return 'Incomplete';
  return provisional ? `At least: ${dmftCategoryLabel(category)}` : dmftCategoryLabel(category);
}

/** A tooth count as shown to the reader. */
export function countText(count: number | null): string {
  return count === null || count === undefined ? 'not entered' : String(count);
}

/** DMFT category colour class using Lily Design System tokens. */
export function dmftCategoryColor(category: DMFTCategory | ''): string {
  switch (category) {
    case 'caries-free':
      return 'bg-success text-success-content border-success';
    case 'very-low':
      return 'bg-success text-success-content border-success';
    case 'low':
      return 'bg-warning text-warning-content border-warning';
    case 'moderate':
      return 'bg-warning text-warning-content border-warning';
    case 'high':
      return 'bg-error text-error-content border-error';
    case 'very-high':
      return 'bg-error text-error-content border-error';
    default:
      return 'bg-base-300 text-base-content border-base-300';
  }
}

/** Tooth number labels for the dental chart (FDI notation, permanent teeth 1-32). */
export function toothLabel(index: number): string {
  // FDI notation maps: upper right 18-11, upper left 21-28, lower left 38-31, lower right 41-48
  const fdiMap: Record<number, string> = {
    1: '18',
    2: '17',
    3: '16',
    4: '15',
    5: '14',
    6: '13',
    7: '12',
    8: '11',
    9: '21',
    10: '22',
    11: '23',
    12: '24',
    13: '25',
    14: '26',
    15: '27',
    16: '28',
    17: '38',
    18: '37',
    19: '36',
    20: '35',
    21: '34',
    22: '33',
    23: '32',
    24: '31',
    25: '41',
    26: '42',
    27: '43',
    28: '44',
    29: '45',
    30: '46',
    31: '47',
    32: '48'
  };
  return fdiMap[index] ?? `T${index}`;
}

/** Quadrant label from tooth number (1-indexed). */
export function quadrantLabel(toothIndex: number): string {
  if (toothIndex >= 1 && toothIndex <= 8) return 'Upper Right';
  if (toothIndex >= 9 && toothIndex <= 16) return 'Upper Left';
  if (toothIndex >= 17 && toothIndex <= 24) return 'Lower Left';
  if (toothIndex >= 25 && toothIndex <= 32) return 'Lower Right';
  return '';
}
