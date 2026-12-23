import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AssessmentData, GradingResult } from '#lib/engine/types.js';
import { calculateAge, hba1cMmolMol, riskBasisText, riskCategoryText } from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: AssessmentData,
  result: GradingResult
): TDocumentDefinitions {
  const age = calculateAge(data.patientDemographics.dateOfBirth);
  const hba1c = hba1cMmolMol(data);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'SCORE2-DIABETES ASSESSMENT REPORT',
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
      {
        text: riskCategoryText(result),
        fontSize: 22,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4]
      },
      {
        text: riskBasisText(result),
        fontSize: 12,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 4]
      },
      {
        text: 'Categories (ESC 2023): low below 5%, moderate 5-9.9%, high 10-19.9%, very high 20% or more. Established cardiovascular disease or severe target-organ damage is very high without a score.',
        fontSize: 8,
        alignment: 'center',
        color: '#6b7280',
        margin: [0, 0, 0, 20]
      },

      sectionHeader('Patient Details'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Name', data.patientDemographics.fullName || 'N/A'),
              field(
                'DOB',
                `${data.patientDemographics.dateOfBirth || 'N/A'}${age ? ` (Age ${age})` : ''}`
              )
            ],
            [
              field('Sex', data.patientDemographics.sex || 'N/A'),
              field('NHS number', data.patientDemographics.nhsNumber || 'N/A')
            ],
            [
              field('Diabetes type', data.diabetesHistory.diabetesType || 'N/A'),
              field('HbA1c', hba1c != null ? `${hba1c} mmol/mol` : 'N/A')
            ],
            [
              field(
                'Blood pressure',
                `${data.bloodPressure.systolicBp ?? 'N/A'}/${data.bloodPressure.diastolicBp ?? 'N/A'} mmHg`
              ),
              field(
                'eGFR',
                data.renalFunction.egfr != null ? `${data.renalFunction.egfr} mL/min/1.73m2` : 'N/A'
              )
            ],
            [
              field(
                'Total cholesterol',
                data.lipidProfile.totalCholesterol != null
                  ? `${data.lipidProfile.totalCholesterol} mmol/L`
                  : 'N/A'
              ),
              field('Smoking', data.lifestyleFactors.smokingStatus || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      ...(result.additionalFlags.length > 0
        ? [
            sectionHeader('Clinical Safety Flags'),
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

      ...(result.firedRules.length > 0
        ? [
            sectionHeader('Clinical Findings'),
            {
              table: {
                headerRows: 1,
                widths: [60, 90, '*', 50],
                body: [
                  [
                    { text: 'Rule ID', bold: true, fontSize: 9 },
                    { text: 'Category', bold: true, fontSize: 9 },
                    { text: 'Finding', bold: true, fontSize: 9 },
                    { text: 'Level', bold: true, fontSize: 9 }
                  ],
                  ...result.firedRules.map((r) => [
                    { text: r.id, fontSize: 8, color: '#6b7280' },
                    { text: r.category, fontSize: 9 },
                    { text: r.description, fontSize: 9 },
                    { text: r.riskLevel, fontSize: 9, bold: true }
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
