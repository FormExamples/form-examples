import { detectAdditionalFlags } from './flagged-issues.js';
import {
  auditCThreshold,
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
} from './mh-rules.js';

// PHQ-9 + GAD-7 grader. Pure functions: take an `AssessmentData` object and
// return the totals, severities and the item scores behind them.
//
// A total is given only when every item is answered. An unanswered item can only
// raise it, so before that "minimal" is withheld, and a higher severity is shown
// as soon as the answers given already reach it.

/** Score one questionnaire from its item answers, in question order. */
function scoreInstrument(values, def) {
  const { answeredTotal, answeredCount, complete } = tallyItems(values);
  const reached = def.severityOf(answeredTotal);
  const severity = complete || reached !== 'minimal' ? reached : '';
  const provisional = !complete && severity !== '';
  const itemScores = [];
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
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').ScoreResult}
 */
function calculatePHQ9(data) {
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
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').ScoreResult}
 */
function calculateGAD7(data) {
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
 * @param {import('./types.js').AssessmentData} data
 * @returns {import('./types.js').GradingResult}
 */
function gradeAssessment(data) {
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

/** Severity-level CSS class hint. */
function severityClass(level) {
  switch (level) {
    case 'minimal':           return 'severity-minimal';
    case 'mild':              return 'severity-mild';
    case 'moderate':          return 'severity-moderate';
    case 'moderately-severe': return 'severity-moderately-severe';
    case 'severe':            return 'severity-severe';
    default:                  return '';
  }
}

/** A questionnaire total as shown to the reader. */
function scoreText(result) {
  if (result.score !== null) return `${result.score} / ${result.maxScore}`;
  return result.provisional ? `At least ${result.answeredTotal} / ${result.maxScore}` : 'No total';
}

/** The AUDIT-C total and what it means, as shown to the reader. */
function auditCText(result) {
  const positive = result.auditCAnsweredTotal >= auditCThreshold;
  if (result.auditC === null && !positive)
    return { score: 'No total', label: 'Incomplete', positive };
  return {
    score: `${result.auditC === null ? 'At least ' : ''}${result.auditCAnsweredTotal} / 12`,
    label: positive
      ? 'Hazardous drinking screen positive'
      : `Below the screening threshold of ${auditCThreshold}`,
    positive
  };
}

export {
  calculatePHQ9,
  calculateGAD7,
  gradeAssessment,
  severityClass,
  scoreText,
  auditCText
};
