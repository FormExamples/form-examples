import type {
  AssessmentData,
  MRSResult,
  MRSSeverity,
  MRSSubscaleResult,
  FiredRule,
  HRTEvaluation,
  HRTRiskClassification
} from './types';
import { mrsRules } from './mrs-rules';
import { calculateAge } from './utils';

/** The highest total in the lowest MRS band. */
const LOWEST_BAND_MAX = 4;
/** The lowest total in the highest MRS band. */
const SEVERE_MIN = 17;

/**
 * Pure function: evaluates all MRS rules against patient data.
 * Returns the MRS total score, subscale scores, severity label,
 * and the list of fired rules (items that contributed to the score).
 *
 * MRS severity bands (Heinemann et al. 2004, Health Qual Life Outcomes 2:45, table 6):
 *   Total 0-4: No/Minimal symptoms
 *   Total 5-8: Mild
 *   Total 9-16: Moderate
 *   Total 17-44: Severe
 *
 * Subscale ranges:
 *   Somatic (4 items, 0-4 each): 0-16
 *   Psychological (4 items, 0-4 each): 0-16
 *   Urogenital (3 items, 0-4 each): 0-12
 *
 * A total or subscale with an unanswered item is null: the sum so far is only a
 * minimum. The lowest band is withheld until every item is answered.
 */
export function calculateMRS(data: AssessmentData): {
  mrsResult: MRSResult;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const sums = { somatic: 0, psychological: 0, urogenital: 0 };
  const unanswered = new Set<string>();

  for (const rule of mrsRules) {
    const score = rule.getScore(data);
    if (score === null) {
      unanswered.add(rule.subscale);
    } else if (score > 0) {
      firedRules.push({
        id: rule.id,
        system: rule.system,
        description: rule.description,
        score
      });
      sums[rule.subscale] += score;
    }
  }

  const minimumScore = sums.somatic + sums.psychological + sums.urogenital;
  const complete = unanswered.size === 0;
  const subscale = (name: keyof MRSSubscaleResult) => (unanswered.has(name) ? null : sums[name]);

  return {
    mrsResult: {
      totalScore: complete ? minimumScore : null,
      minimumScore,
      severity: complete || minimumScore > LOWEST_BAND_MAX ? getMRSSeverity(minimumScore) : '',
      provisional: !complete && minimumScore > LOWEST_BAND_MAX && minimumScore < SEVERE_MIN,
      subscales: {
        somatic: subscale('somatic'),
        psychological: subscale('psychological'),
        urogenital: subscale('urogenital')
      }
    },
    firedRules
  };
}

/** Determine MRS severity from total score. */
export function getMRSSeverity(totalScore: number): MRSSeverity {
  if (totalScore <= LOWEST_BAND_MAX) return 'No/Minimal';
  if (totalScore <= 8) return 'Mild';
  if (totalScore < SEVERE_MIN) return 'Moderate';
  return 'Severe';
}

/** The MRS items with no answer. */
export function missingMRSItems(data: AssessmentData): string[] {
  return mrsRules.filter((rule) => rule.getScore(data) === null).map((rule) => rule.description);
}

/** The unanswered questions about contraindications. */
function missingContraindications(data: AssessmentData): string[] {
  const screen = data.contraindicationsScreen;
  const questions: [string, string][] = [
    [screen.breastCancerHistory, 'Breast cancer history'],
    [screen.undiagnosedVaginalBleeding, 'Undiagnosed vaginal bleeding'],
    [screen.pregnancy, 'Pregnancy'],
    [screen.activeCardiovascularDisease, 'Active cardiovascular disease'],
    [screen.liverDisease, 'Liver disease']
  ];
  return questions.filter(([answer]) => answer === '').map(([, label]) => label);
}

/** The unanswered questions about caution factors. */
function missingCautionFactors(data: AssessmentData): string[] {
  const { menopausalStatus, ageAtMenopause } = data.menopauseStatus;
  const breast = data.breastHealth;
  const questions: [boolean, string][] = [
    [data.contraindicationsScreen.vteHistory === '', 'Venous thromboembolism history'],
    [breast.brcaStatus === '', 'BRCA status'],
    [breast.familyHistoryBreastCancer === '', 'Family history of breast cancer'],
    [breast.familyHistoryOvarianCancer === '', 'Family history of ovarian cancer'],
    [menopausalStatus === '' && ageAtMenopause === null, 'Menopausal status'],
    [menopausalStatus === 'post' && ageAtMenopause === null, 'Age at menopause'],
    [
      ageAtMenopause !== null && calculateAge(data.demographics.dateOfBirth) === null,
      'Date of birth'
    ],
    [data.cardiovascularRisk.qriskScore === null, 'QRISK score']
  ];
  return questions.filter(([missing]) => missing).map(([, label]) => label);
}

/** The unanswered questions that the HRT risk classification needs. */
export function missingRiskQuestions(data: AssessmentData): string[] {
  return [...missingContraindications(data), ...missingCautionFactors(data)];
}

/** Whole years since menopause, or null when either age is not known. */
export function yearsSinceMenopause(data: AssessmentData): number | null {
  const age = calculateAge(data.demographics.dateOfBirth);
  const { ageAtMenopause } = data.menopauseStatus;
  return age !== null && ageAtMenopause !== null && ageAtMenopause > 0
    ? age - ageAtMenopause
    : null;
}

/**
 * Classify HRT risk-benefit based on contraindications and patient history.
 * This is the form's own classification, not a published instrument.
 *
 * Contraindicated: any one of
 *   - Breast cancer history
 *   - Undiagnosed vaginal bleeding
 *   - Active cardiovascular disease
 *   - Pregnancy
 *   - Active liver disease
 *
 * Caution factors: two or more is Cautious, one is Acceptable
 *   - VTE history
 *   - BRCA positive
 *   - Family history of breast cancer; of ovarian cancer
 *   - More than 10 years after menopause
 *   - QRISK above 10%
 *
 * Favourable: none of these, with every question answered. Until then it is ''.
 */
export function classifyHRTRisk(data: AssessmentData): HRTRiskClassification {
  const screen = data.contraindicationsScreen;
  if (
    screen.breastCancerHistory === 'yes' ||
    screen.undiagnosedVaginalBleeding === 'yes' ||
    screen.pregnancy === 'yes' ||
    screen.activeCardiovascularDisease === 'yes' ||
    screen.liverDisease === 'yes'
  ) {
    return 'Contraindicated';
  }

  const cautionFactors = [
    screen.vteHistory === 'yes',
    data.breastHealth.brcaStatus === 'positive',
    data.breastHealth.familyHistoryBreastCancer === 'yes',
    data.breastHealth.familyHistoryOvarianCancer === 'yes',
    (yearsSinceMenopause(data) ?? 0) > 10,
    (data.cardiovascularRisk.qriskScore ?? 0) > 10
  ].filter(Boolean).length;

  if (cautionFactors >= 2) return 'Cautious';
  if (cautionFactors === 1) return 'Acceptable';
  return missingRiskQuestions(data).length > 0 ? '' : 'Favourable';
}

/** Everything the engine works out, except the flags. */
export function evaluateHRT(data: AssessmentData): HRTEvaluation {
  const { mrsResult, firedRules } = calculateMRS(data);
  const riskClassification = classifyHRTRisk(data);
  // Cautious can still become Contraindicated; Acceptable can become either.
  const open =
    riskClassification === 'Cautious' ? missingContraindications(data) : missingRiskQuestions(data);
  return {
    mrsResult,
    riskClassification,
    riskProvisional: ['Acceptable', 'Cautious'].includes(riskClassification) && open.length > 0,
    firedRules
  };
}
