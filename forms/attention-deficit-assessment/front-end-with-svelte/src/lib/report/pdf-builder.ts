import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';
import { asrsClassificationLabel, asrsScoreText, calculateAge } from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: AssessmentData,
  result: GradingResult
): TDocumentDefinitions {
  const age = calculateAge(data.demographics.dateOfBirth);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'ADHD ASSESSMENT REPORT (ASRS v1.1)',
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
      // Title & Classification
      {
        text: asrsClassificationLabel(result.classification, result.provisional),
        fontSize: 18,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4]
      },
      {
        text: `${result.shadedCount} of 6 Part A answers in the shaded range. ASRS total: ${asrsScoreText(result.asrsTotal, 72)}`,
        fontSize: 12,
        alignment: 'center',
        color: '#6b7280',
        margin: [0, 0, 0, 20]
      },

      // Score Breakdown
      sectionHeader('Score Breakdown'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Part A Score', asrsScoreText(result.partAScore, 24)),
              field('Part B Score', asrsScoreText(result.partBScore, 48))
            ],
            [
              field('Inattentive Subscore', asrsScoreText(result.inattentiveSubscore, 36)),
              field(
                'Hyperactive-Impulsive Subscore',
                asrsScoreText(result.hyperactiveImpulsiveSubscore, 36)
              )
            ],
            [
              field('Part A Shaded Answers', `${result.shadedCount}/6`),
              field(
                'Screening Result',
                asrsClassificationLabel(result.classification, result.provisional)
              )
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
              field('Occupation', data.demographics.occupation || 'N/A')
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
            sectionHeader('Findings'),
            {
              table: {
                headerRows: 1,
                widths: [70, 90, '*'],
                body: [
                  [
                    { text: 'Rule ID', bold: true, fontSize: 9 },
                    { text: 'Domain', bold: true, fontSize: 9 },
                    { text: 'Finding', bold: true, fontSize: 9 }
                  ],
                  ...result.firedRules.map((r) => [
                    { text: r.id, fontSize: 8, color: '#6b7280' },
                    { text: r.domain, fontSize: 9 },
                    { text: r.description, fontSize: 9 }
                  ])
                ]
              },
              layout: 'lightHorizontalLines',
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      // Medications
      ...(data.medications.length > 0
        ? [
            sectionHeader('Medications'),
            {
              ul: data.medications.map((m) => `${m.name} ${m.dose} ${m.frequency}`),
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      // Allergies
      ...(data.allergies.length > 0
        ? [
            sectionHeader('Allergies'),
            {
              ul: data.allergies.map(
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
