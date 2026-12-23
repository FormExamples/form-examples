import type {
  AssessmentData,
  FiredCriterion,
  GradingResult,
  IdeationLevel,
  RiskTier
} from './types';
import { cssrsRules, unansweredItems } from './cssrs-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Management recommendation per risk tier (spec §4 tier table).
 */
const MANAGEMENT: Record<RiskTier | 'incomplete' | 'provisional', string> = {
  high: 'Urgent / immediate psychiatric or crisis response. Do not leave the person alone; ensure safety; remove or restrict access to lethal means; complete a safety plan; arrange emergency mental-health evaluation per local protocol.',
  moderate:
    'Timely mental-health / behavioural evaluation; safety planning; means-restriction counselling; increased monitoring and defined follow-up.',
  low: 'Supportive response; document; discuss with a clinician; provide crisis resources (e.g. helpline); routine follow-up and re-screen on any change.',
  incomplete:
    'Do not treat this screen as low risk. Ask the missing questions now, before the person leaves, and re-score.',
  provisional:
    'The screen is incomplete and the tier could be High: ask the missing questions now, before the person leaves.'
};

/**
 * Evaluate every C-SSRS rule and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of cssrsRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          criterion: rule.criterion,
          level: rule.level,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`C-SSRS rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the full C-SSRS classification for the supplied
 * assessment data. This is a status- and severity-classification form — there
 * is NO numeric total, no cut-off, and no band table.
 *
 * Classification algorithm (spec §4):
 *   ideationLevel = highest N in 1..5 whose ideation item == 'yes'; else null when
 *                   an ideation item is unanswered, else 0
 *
 *   suicidalBehaviourPresent =
 *       actualAttempt == 'yes' || interruptedAttempt == 'yes'
 *    || abortedAttempt == 'yes' || preparatoryActs == 'yes'
 *   (non-suicidal self-injury does NOT count towards this)
 *
 *   recentBehaviour = suicidalBehaviourPresent && behaviourRecency == 'within-3-months'
 *   highLethality   = (actualLethality != null && actualLethality >= 3)
 *                  || (potentialLethality != null && potentialLethality == 2)
 *
 *   riskTier =
 *       HIGH      if ideationLevel >= 4 || recentBehaviour || highLethality
 *       MODERATE  else if ideationLevel == 3 || suicidalBehaviourPresent
 *       ''        else if an input is unanswered (withheld)
 *       LOW       otherwise    // ideationLevel 1-2 with no behaviour, or none
 */
export function calculateCssrsGrade(data: AssessmentData): GradingResult {
  const timestamp = new Date().toISOString();
  const firedCriteria = evaluateCriteria(data);

  const missing = unansweredItems(data);

  // Highest affirmative ideation item sets the ordinal level. With none, the level
  // is 0 only when every item asked was answered "no"; otherwise it is not known.
  let highestYes: IdeationLevel = 0;
  for (const f of firedCriteria) {
    if (f.criterion === 'ideation' && f.level > highestYes) {
      highestYes = f.level as IdeationLevel;
    }
  }
  const ideationMissing = missing.some((m) => /^Q[1-5] /.test(m.label));
  const ideationLevel = highestYes === 0 && ideationMissing ? null : highestYes;

  const b = data.behaviour;
  const behaviours = [b.actualAttempt, b.interruptedAttempt, b.abortedAttempt, b.preparatoryActs];
  // null means not known: no "yes", but not every item answered.
  const suicidalBehaviourPresent = behaviours.includes('yes')
    ? true
    : behaviours.includes('')
      ? null
      : false;

  const recentBehaviour =
    suicidalBehaviourPresent && b.behaviourRecency === ''
      ? null
      : suicidalBehaviourPresent && b.behaviourRecency === 'within-3-months';

  const al = data.lethality.actualLethality;
  const pl = data.lethality.potentialLethality;
  const highLethality = (al !== null && al >= 3) || (pl !== null && pl === 2);

  // The least severe tier still possible. Low is withheld ('') while any input is
  // missing: an incomplete screen must never read as low risk.
  let riskTier: RiskTier | '';
  if (highestYes >= 4 || recentBehaviour || highLethality) {
    riskTier = 'high';
  } else if (highestYes === 3 || suicidalBehaviourPresent) {
    riskTier = 'moderate';
  } else {
    riskTier = missing.length > 0 ? '' : 'low';
  }
  const provisional = riskTier === 'moderate' && missing.some((m) => m.high);

  const managementRecommendation =
    riskTier === ''
      ? MANAGEMENT.incomplete
      : provisional
        ? `${MANAGEMENT.moderate} ${MANAGEMENT.provisional}`
        : MANAGEMENT[riskTier];

  // Record the derived tier decision as a `tier` audit row, mirroring the
  // grade_rule table's `tier` criterion.
  const behaviourNote =
    recentBehaviour === null
      ? ', suicidal behaviour of unknown date'
      : ', non-recent suicidal behaviour';
  firedCriteria.push({
    id: 'R-TIER-01',
    criterion: 'tier',
    level: 0,
    category: 'risk-tier',
    description:
      riskTier === ''
        ? `Risk tier withheld — ${missing.length} unanswered input(s)`
        : riskTier === 'high'
          ? `High risk tier — ideation level ${ideationLevel ?? 'not known'}${recentBehaviour ? ', recent suicidal behaviour' : ''}${highLethality ? ', high-lethality attempt' : ''}`
          : riskTier === 'moderate'
            ? `${provisional ? 'At least moderate' : 'Moderate'} risk tier — ideation level ${ideationLevel ?? 'not known'}${suicidalBehaviourPresent ? behaviourNote : ''}`
            : `Low risk tier — ideation level ${ideationLevel} with no suicidal behaviour`
  });

  const flaggedIssues = detectFlaggedIssues(data, {
    ideationLevel,
    suicidalBehaviourPresent,
    recentBehaviour,
    highLethality,
    riskTier
  });

  return {
    ideationLevel,
    suicidalBehaviourPresent,
    recentBehaviour,
    highLethality,
    riskTier,
    provisional,
    managementRecommendation,
    firedCriteria,
    flaggedIssues,
    timestamp
  };
}
