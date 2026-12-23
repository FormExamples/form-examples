import type {
  AssessmentData,
  UKMECMethodResult,
  UKMECEvaluation,
  FiredRule,
  UKMECCategory,
  GradingResult
} from './types';
import { categoryFor, methods, openQuestions, selectRows } from './ukmec-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * The UKMEC category of each method: the highest that any answer gives it.
 *
 * An unanswered question that could still raise a method's category leaves that
 * method unfinished. UKMEC 1 is then withheld; a higher category is shown as the
 * least it can be. UKMEC does not classify barrier methods, fertility awareness or
 * sterilisation, so they have no category.
 */
export function evaluateUKMEC(data: AssessmentData): UKMECEvaluation {
  const firedRules: FiredRule[] = [];
  const selected = selectRows(data);
  const open = openQuestions(data);
  const currentMethod = data.currentContraception.currentMethod;

  const ukmecResults: UKMECMethodResult[] = Object.keys(methods).map((method) => {
    const { label: methodLabel, suffix, column } = methods[method];
    if (column === null) {
      return { method, methodLabel, category: null, status: 'not-covered', reasons: [] };
    }
    let category: UKMECCategory = 1;
    const reasons: string[] = [];
    for (const row of selected) {
      const score = categoryFor(row, method, currentMethod) as UKMECCategory;
      if (score === 1) continue;
      if (score > category) category = score;
      const description = `${row.description}: UKMEC ${score}`;
      reasons.push(description);
      firedRules.push({
        id: `UKMEC-${row.code}-${suffix}`,
        domain: row.domain,
        description,
        score
      });
    }
    const couldRise = open.some((q) =>
      q.rows.some((row) => (categoryFor(row, method, currentMethod) as number) > category)
    );
    if (!couldRise) return { method, methodLabel, category, status: 'final', reasons };
    return category === 1
      ? { method, methodLabel, category: null, status: 'incomplete', reasons }
      : { method, methodLabel, category, status: 'at-least', reasons };
  });

  const preferred = ukmecResults.find(
    (r) => r.method === data.preferencesPriorities.preferredMethod
  );
  const unfinished = ukmecResults.some((r) => r.status === 'at-least' || r.status === 'incomplete');
  const highest = Math.max(...ukmecResults.map((r) => r.category ?? 1)) as UKMECCategory;

  return {
    ukmecResults,
    // UKMEC 1 overall would be reassuring, so it waits for every method.
    overallHighestCategory: unfinished && highest === 1 ? null : highest,
    provisional: unfinished && highest > 1 && highest < 4,
    preferredMethodCategory: preferred ? preferred.category : null,
    missingItems: open.map((q) => q.label),
    firedRules
  };
}

/**
 * The full {@link GradingResult} for an assessment, shared by the wizard, the
 * report and the clinician dashboard.
 */
export function gradeContraception(data: AssessmentData): GradingResult {
  const evaluation = evaluateUKMEC(data);
  return {
    ...evaluation,
    additionalFlags: detectAdditionalFlags(data, evaluation.ukmecResults),
    timestamp: new Date().toISOString()
  };
}
