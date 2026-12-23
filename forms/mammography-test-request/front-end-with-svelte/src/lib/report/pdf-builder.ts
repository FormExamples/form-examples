import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { MammographyRequest, GradingResult } from '#lib/engine/types.js';
import {
  appropriatenessLabel,
  triageTierLabel,
  priorityLabel,
  examTypeLabel,
  indicationLabel,
  lateralityLabel,
  ageInYears,
  atLeast
} from '#lib/engine/utils.js';

/** Build the printable vetting report as a pdfmake document definition. */
export function buildPdfDocument(
  data: MammographyRequest,
  result: GradingResult
): TDocumentDefinitions {
  const age = ageInYears(data.patient.dateOfBirth);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'MAMMOGRAPHY TEST REQUEST — VETTING REPORT',
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 10,
      color: '#6b7280',
      bold: true
    },
    footer: (currentPage: number, pageCount: number) => ({
      text: `Page ${currentPage} of ${pageCount} | Generated ${new Date(result.gradedAt).toLocaleString()}`,
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 8,
      color: '#9ca3af'
    }),
    content: [
      {
        text: result.recommendationLabel,
        fontSize: 22,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4]
      },
      {
        text: `Triage: ${triageTierLabel(result.triageTier)}${result.targetTimeframe ? ` · ${result.targetTimeframe}` : ''}`,
        fontSize: 12,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 4] as [number, number, number, number]
      },
      {
        text: result.twoWeekWaitEligible ? 'Two-week-wait eligible' : 'Not two-week-wait',
        fontSize: 11,
        alignment: 'center',
        color: result.twoWeekWaitEligible ? '#dc2626' : '#4b5563',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      sectionHeader('Four-axis grade'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field(
                'A · Appropriateness',
                `${result.appropriatenessScore ?? '–'} / 9 — ${appropriatenessLabel(result.appropriatenessBand)}`
              ),
              field('B · Cancer-pathway urgency', triageTierLabel(result.triageTier))
            ],
            [
              field('C · Completeness', `${result.completenessPercent}%`),
              field(
                'D · Clinical priority',
                atLeast(priorityLabel(result.priorityBand), result.provisional)
              )
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      ...(result.twoWeekWaitEligible && result.twoWeekWaitRationale
        ? [
            {
              text: result.twoWeekWaitRationale,
              italics: true,
              fontSize: 9,
              color: '#4b5563',
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      sectionHeader('Patient details'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Name', `${data.patient.givenName} ${data.patient.familyName}`),
              field(
                'DOB',
                `${data.patient.dateOfBirth || 'N/A'}${age !== null ? ` (Age ${age})` : ''}`
              )
            ],
            [
              field('NHS number', data.patient.nhsNumber || 'N/A'),
              field(
                'Exam',
                `${examTypeLabel(data.request.examType)} · ${lateralityLabel(data.request.laterality)}`
              )
            ],
            [
              field('Indication', indicationLabel(data.request.primaryIndication)),
              field('Clinician', data.clinician.clinicianName || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      ...(data.request.clinicalQuestion
        ? [
            sectionHeader('Clinical question'),
            {
              text: data.request.clinicalQuestion,
              fontSize: 10,
              margin: [0, 0, 0, 16] as [number, number, number, number]
            }
          ]
        : []),

      ...(result.flags.length > 0
        ? [
            sectionHeader('Safety flags'),
            {
              ul: result.flags.map((f) => ({
                text: `[${f.priority.toUpperCase()}] ${f.category}: ${f.description} — ${f.suggestedAction}`,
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

      ...(result.firedRules.length > 0
        ? [
            sectionHeader('Fired rules'),
            {
              table: {
                headerRows: 1,
                widths: [110, 70, '*'],
                body: [
                  [
                    { text: 'Rule ID', bold: true, fontSize: 9 },
                    { text: 'Axis', bold: true, fontSize: 9 },
                    { text: 'Description', bold: true, fontSize: 9 }
                  ],
                  ...result.firedRules.map((r) => [
                    { text: r.ruleId, fontSize: 8, color: '#6b7280' },
                    { text: r.axis, fontSize: 9 },
                    { text: r.description, fontSize: 9 }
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
