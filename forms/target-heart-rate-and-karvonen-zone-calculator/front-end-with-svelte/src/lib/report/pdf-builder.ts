import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';
import { bandLabel, priorityLabel } from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: AssessmentData,
  result: GradingResult
): TDocumentDefinitions {
  const scoreText =
    result.score === null || result.score === undefined
      ? result.complete
        ? 'Not applicable'
        : 'Incomplete'
      : String(result.score);
  const flagItems = (result.flaggedIssues ?? []).map(
    (f) => `[${priorityLabel(f.priority)}] ${f.description} — ${f.suggestedAction}`
  );
  const ruleItems = (result.firedRules ?? []).map((r) => `${r.id} (${r.points}): ${r.description}`);
  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'KARVONEN HR ZONES \u2014 ASSESSMENT REPORT',
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 10,
      color: '#6b7280',
      bold: true
    },
    content: [
      {
        text: `Karvonen HR Zones: ${scoreText}`,
        fontSize: 22,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 6]
      },
      {
        text: bandLabel(result.riskBand ?? '', result.complete),
        fontSize: 13,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 6]
      },
      {
        text: result.recommendedAction || 'Complete all scored items.',
        fontSize: 11,
        alignment: 'center',
        margin: [0, 0, 0, 16]
      },
      { text: 'Flagged issues', fontSize: 13, bold: true, margin: [0, 8, 0, 4] },
      flagItems.length > 0 ? { ul: flagItems } : { text: 'No safety flags raised.' },
      { text: 'Fired rules', fontSize: 13, bold: true, margin: [0, 12, 0, 4] },
      ruleItems.length > 0 ? { ul: ruleItems } : { text: 'No rules fired.' },
      {
        text: `Serialized record size: ${JSON.stringify(data).length} bytes`,
        fontSize: 8,
        color: '#6b7280',
        margin: [0, 16, 0, 0]
      }
    ]
  };
}
