import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AssessmentData, AssessmentReport } from '#lib/engine/types.js';
import { gradeLabel, gradeText, scoreText } from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: AssessmentData,
  result: AssessmentReport
): TDocumentDefinitions {
  const c = data.candidate;
  const g = result.grading;
  const scores = g.perCriterionScores.map((s) => {
    if (s.domain === 'clinical') return `${s.label}: ${s.meanScore ?? 'not rated'} / ${s.maxScore}`;
    return `${s.label}: ${scoreText(s.meanScore, s.maxScore)} (role-play 1: ${s.rolePlay1Score ?? 'not rated'}, role-play 2: ${s.rolePlay2Score ?? 'not rated'})`;
  });

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'OET SPEAKING ASSESSMENT REPORT (MEDICINE)',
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
      // Score & grade
      {
        text: gradeText(g),
        fontSize: 24,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 2]
      },
      {
        text: gradeLabel(g.grade),
        fontSize: 13,
        bold: true,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 2]
      },
      {
        text: `Score: ${scoreText(g.scaledScore, 500)}  •  Linguistic: ${scoreText(g.linguisticTotal, 24)}  •  Clinical: ${scoreText(g.clinicalTotal, 15)}`,
        fontSize: 10,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 20]
      },

      // Candidate details
      sectionHeader('Candidate Details'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Name', c.candidateName || 'N/A'),
              field('Candidate ID', c.candidateId || 'N/A')
            ],
            [
              field('Test centre', c.testCentre || 'N/A'),
              field('First language', c.firstLanguage || 'N/A')
            ],
            [field('Date of test', c.testDate || 'N/A'), field('Examiner', c.examinerName || 'N/A')]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      // Criterion scores
      sectionHeader('Criterion Scores'),
      { ul: scores, margin: [0, 0, 0, 16] as [number, number, number, number] },

      // Flagged issues
      ...(result.additionalFlags.length > 0
        ? [
            sectionHeader('Flagged Issues for the Assessment Lead'),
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

      // Examiner notes
      ...(data.clinicalIndicators.examinerNotes
        ? [
            sectionHeader('Examiner Notes'),
            {
              text: data.clinicalIndicators.examinerNotes,
              fontSize: 10,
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
