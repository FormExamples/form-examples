import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';
import {
  calculateAge,
  categoryDescription,
  categoryText,
  clusterText,
  dsm5Text,
  scoreText
} from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: AssessmentData,
  result: GradingResult
): TDocumentDefinitions {
  const age = calculateAge(data.demographics.dateOfBirth);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'POST-TRAUMATIC STRESS ASSESSMENT REPORT (PCL-5)',
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 10,
      color: '#6b7280',
      bold: true
    },
    footer: (currentPage: number, pageCount: number) => ({
      text: `Page ${currentPage} of ${pageCount} | Generated ${new Date(result.timestamp).toLocaleString()}`,
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 8,
      color: '#9ca3af'
    }),
    content: [
      // Total score & severity
      {
        text: `PCL-5 Total: ${scoreText(result.totalScore, result.answeredTotal, result.provisional)}`,
        fontSize: 24,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4]
      },
      {
        text: `${categoryText(result.category, result.provisional)} — ${categoryDescription(result.category)}`,
        fontSize: 12,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 4]
      },
      {
        text: dsm5Text(result.probableDsm5Diagnosis),
        fontSize: 11,
        alignment: 'center',
        color: result.probableDsm5Diagnosis ? '#dc2626' : '#4b5563',
        margin: [0, 0, 0, 20]
      },

      // Cluster subscores
      sectionHeader('Cluster Subscores'),
      {
        table: {
          widths: ['*', '*', '*', '*'],
          body: [
            [
              field('B — Intrusion', clusterText(result.clusterScores.b, 20)),
              field('C — Avoidance', clusterText(result.clusterScores.c, 8)),
              field('D — Neg. Alterations', clusterText(result.clusterScores.d, 28)),
              field('E — Arousal', clusterText(result.clusterScores.e, 24))
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      // Patient Details
      sectionHeader('Patient Details'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Name', `${data.demographics.givenName} ${data.demographics.familyName}`),
              field('DOB', `${data.demographics.dateOfBirth}${age ? ` (Age ${age})` : ''}`)
            ],
            [
              field('Sex', data.demographics.sex || 'N/A'),
              field('Trauma event', data.traumaEvent.eventDescription || 'Not specified')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      // Additional Flags
      ...(result.additionalFlags.length > 0
        ? [
            sectionHeader('Flagged Issues for Clinician'),
            {
              ul: result.additionalFlags.map((f) => ({
                text: `[${f.priority.toUpperCase()}] ${f.category}: ${f.message}`,
                color:
                  f.priority === 'high'
                    ? '#dc2626'
                    : f.priority === 'medium'
                      ? '#d97706'
                      : '#4b5563',
                margin: [0, 2, 0, 2] as [number, number, number, number]
              })),
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      // Fired Rules
      ...(result.firedRules.length > 0
        ? [
            sectionHeader('Scoring Justification'),
            {
              table: {
                headerRows: 1,
                widths: [60, 100, '*', 60],
                body: [
                  [
                    { text: 'Rule ID', bold: true, fontSize: 9 },
                    { text: 'Category', bold: true, fontSize: 9 },
                    { text: 'Finding', bold: true, fontSize: 9 },
                    { text: 'Severity', bold: true, fontSize: 9 }
                  ],
                  ...result.firedRules.map((r) => [
                    { text: r.id, fontSize: 8, color: '#6b7280' },
                    { text: r.category, fontSize: 9 },
                    { text: r.description, fontSize: 9 },
                    { text: r.severity.toUpperCase(), fontSize: 9, bold: true }
                  ])
                ]
              },
              layout: 'lightHorizontalLines',
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : [])
    ],
    defaultStyle: {
      fontSize: 10
    }
  };
}

function sectionHeader(text: string) {
  return {
    text,
    fontSize: 14,
    bold: true,
    color: '#1f2937',
    margin: [0, 8, 0, 8] as [number, number, number, number]
  };
}

function field(label: string, value: string) {
  return {
    text: [{ text: `${label}: `, bold: true, color: '#6b7280' }, { text: value }],
    margin: [0, 4, 0, 4] as [number, number, number, number]
  };
}
