import type { AssessmentData, GradingResult, ItemScore, ScoreResult, SeverityLevel } from './types';
import { detectAdditionalFlags } from './flagged-issues';
import {
  gad7Questions,
  gad7Severity,
  gad7SeverityLabel,
  gadKeys,
  phq9Questions,
  phq9Severity,
  phq9SeverityLabel,
  phqKeys,
  tallyAuditC,
  tallyItems
} from './mh-rules';

// PHQ-9 + GAD-7 grader. Pure functions: take an `AssessmentData` object and
// return the totals, severities and the item scores behind them.
//
// A total is given only when every item is answered. An unanswered item can only
// raise it, so before that "minimal" is withheld, and a higher severity is shown
// as soon as the answers given already reach it.

interface Instrument {
  instrument: string;
  idPrefix: string;
  maxScore: number;
  questions: string[];
  severityOf: (score: number) => SeverityLevel;
  labelOf: (severity: SeverityLevel) => string;
}

/** Score one questionnaire from its item answers, in question order. */
function scoreInstrument(values: (number | null)[], def: Instrument): ScoreResult {
  const { answeredTotal, answeredCount, complete } = tallyItems(values);
  const reached = def.severityOf(answeredTotal);
  const severity = complete || reached !== 'minimal' ? reached : '';
  const provisional = !complete && severity !== '';
  const itemScores: ItemScore[] = [];
  values.forEach((score, i) => {
    if (score === null || score === undefined) return;
    itemScores.push({
      id: `${def.idPrefix}-${String(i + 1).padStart(2, '0')}`,
      question: def.questions[i],
      score
    });
  });
  return {
    instrument: def.instrument,
    score: complete ? answeredTotal : null,
    answeredTotal,
    answeredCount,
    itemCount: values.length,
    maxScore: def.maxScore,
    severity,
    provisional,
    label:
      severity === '' ? 'Incomplete' : `${provisional ? 'At least: ' : ''}${def.labelOf(severity)}`,
    itemScores
  };
}

/**
 * PHQ-9 depression score.
 */
export function calculatePHQ9(data: AssessmentData): ScoreResult {
  return scoreInstrument(
    phqKeys.map((key) => data.phqResponses[key]),
    {
      instrument: 'PHQ-9',
      idPrefix: 'PHQ9',
      maxScore: 27,
      questions: phq9Questions,
      severityOf: phq9Severity,
      labelOf: phq9SeverityLabel
    }
  );
}

/**
 * GAD-7 anxiety score.
 */
export function calculateGAD7(data: AssessmentData): ScoreResult {
  return scoreInstrument(
    gadKeys.map((key) => data.gadResponses[key]),
    {
      instrument: 'GAD-7',
      idPrefix: 'GAD7',
      maxScore: 21,
      questions: gad7Questions,
      severityOf: gad7Severity,
      labelOf: gad7SeverityLabel
    }
  );
}

/**
 * Grade PHQ-9, GAD-7 and AUDIT-C, and detect the additional flags.
 */
export function gradeAssessment(data: AssessmentData): GradingResult {
  const auditC = tallyAuditC(data.substanceUse);
  return {
    phq9: calculatePHQ9(data),
    gad7: calculateGAD7(data),
    auditC: auditC.complete ? auditC.answeredTotal : null,
    auditCAnsweredTotal: auditC.answeredTotal,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
