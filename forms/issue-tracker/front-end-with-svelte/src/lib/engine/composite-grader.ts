import type { CompositePriority, FiredRule, GradeResult, IssueTrackerAssessment } from './types';
import { gradePriority } from './priority-rules';
import { gradeSeverity } from './severity-rules';
import { gradeMagnitude } from './magnitude-rules';
import { gradeHarm } from './harm-rules';
import { gradeFailure } from './failure-rules';
import { gradeMoscow } from './moscow-rules';
import { gradeFrequency } from './frequency-rules';
import { computeFlags } from './flagged-issues';
import { maxBand, missingScores } from './utils';

// Top-level scoring entrypoint. Takes a complete IssueTrackerAssessment and
// returns the seven raw scores, the composite priority, fired rules, and
// safety flags.
//
// Algorithm: max-grade. The composite is the worst single-dimension band
// across all seven instruments. The composite is `low` only when *every*
// instrument is scored and in its low band; until then a would-be `low` is withheld (`''`).
export function gradeIssue(data: IssueTrackerAssessment): GradeResult {
  const priority = gradePriority(data.scores);
  const severity = gradeSeverity(data.scores);
  const magnitude = gradeMagnitude(data.scores);
  const harm = gradeHarm(data.scores);
  const failure = gradeFailure(data.scores);
  const moscow = gradeMoscow(data.scores);
  const frequency = gradeFrequency(data.scores);

  const compositeBand = maxBand(
    priority.band,
    severity.band,
    magnitude.band,
    harm.band,
    failure.band,
    moscow.band,
    frequency.band
  );
  // A missing score can only raise the priority, so a raised priority already stands.
  const complete = missingScores(data.scores).length === 0;
  const compositePriority: CompositePriority =
    compositeBand === 'low' && !complete ? '' : compositeBand;
  const provisional =
    !complete && (compositePriority === 'moderate' || compositePriority === 'high');

  const firedRules: FiredRule[] = [
    ...priority.firedRules,
    ...severity.firedRules,
    ...magnitude.firedRules,
    ...harm.firedRules,
    ...failure.firedRules,
    ...moscow.firedRules,
    ...frequency.firedRules
  ];
  if (compositePriority !== '') {
    firedRules.push({
      ruleId: `R-COMPOSITE-${compositePriority.toUpperCase()}`,
      instrument: 'composite',
      grade: compositePriority,
      category: 'composite',
      description: `Composite priority is ${compositePriority} — the worst band across all seven instruments.`,
      band: compositeBand
    });
  }

  const additionalFlags = computeFlags(data);

  return {
    scoreByPriorityRank: data.scores.scoreByPriorityRank,
    scoreBySeverityOfImpact: data.scores.scoreBySeverityOfImpact,
    scoreByMagnitudeOfDamage: data.scores.scoreByMagnitudeOfDamage,
    scoreByHarmGrade: data.scores.scoreByHarmGrade,
    scoreByFailureCondition: data.scores.scoreByFailureCondition,
    scoreByMoscowRequirement: data.scores.scoreByMoscowRequirement,
    scoreByFrequencyPercent: data.scores.scoreByFrequencyPercent,
    compositePriority,
    provisional,
    firedRules,
    additionalFlags
  };
}
