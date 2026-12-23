import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { CasualtyCardData, GradingResult } from '#lib/engine/types.js';
import { totalLabel, gradedBandLabel, mtsCategoryLabel, calculateAge } from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: CasualtyCardData,
  result: GradingResult
): TDocumentDefinitions {
  const age = calculateAge(data.demographics.dateOfBirth);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'CASUALTY CARD REPORT',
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
      // NEWS2 score & clinical response
      {
        text: `NEWS2 Score: ${totalLabel(result.news2.totalScore, result.news2.complete)}`,
        fontSize: 24,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4]
      },
      {
        text: gradedBandLabel(result.news2.clinicalResponse, result.news2.complete),
        fontSize: 12,
        alignment: 'center' as const,
        color: '#4b5563',
        margin: [0, 0, 0, 20] as [number, number, number, number]
      },

      // Patient details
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
              field('NHS Number', data.demographics.nhsNumber || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      // NEWS2 parameter breakdown
      sectionHeader('NEWS2 Parameter Scores'),
      {
        table: {
          headerRows: 1,
          widths: ['*', '*', 50],
          body: [
            [
              { text: 'Parameter', bold: true, fontSize: 9 },
              { text: 'Value', bold: true, fontSize: 9 },
              { text: 'Score', bold: true, fontSize: 9 }
            ],
            ...result.news2.parameterScores.map((p) => [
              { text: p.parameter, fontSize: 9 },
              { text: p.value, fontSize: 9 },
              { text: p.score === null ? '-' : String(p.score), fontSize: 9, bold: true }
            ])
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      // Triage
      ...(data.arrivalTriage.mtsCategory
        ? [
            sectionHeader('Triage'),
            {
              text: `MTS Category: ${mtsCategoryLabel(data.arrivalTriage.mtsCategory)}`,
              fontSize: 10,
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      // Flagged issues
      ...(result.flaggedIssues.length > 0
        ? [
            sectionHeader('Flagged Issues for Clinical Review'),
            {
              ul: result.flaggedIssues.map((f) => ({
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

      // Allergies
      ...(data.medicalHistory.allergies.length > 0
        ? [
            sectionHeader('Allergies'),
            {
              ul: data.medicalHistory.allergies.map(
                (a) => `${a.allergen} - ${a.reaction}${a.severity ? ` (${a.severity})` : ''}`
              ),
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
