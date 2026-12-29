import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { AmbulatoryBloodPressureResult, GradingResult } from '#lib/engine/types.js';
import {
  recordingAdequacyLabel,
  recommendationLabel,
  resultClassificationLabel,
  abnormalitySeverityLabel,
  followUpUrgencyLabel,
  monitoringTypeLabel,
  reportStatusLabel,
  dipperStatusLabel
} from '#lib/engine/utils.js';

type Margin = [number, number, number, number];

/** Formats a systolic/diastolic average pair as "120/76 mmHg" or "N/A". */
function bp(systolic: number | null, diastolic: number | null): string {
  if (systolic === null && diastolic === null) return 'N/A';
  return `${systolic ?? '—'}/${diastolic ?? '—'} mmHg`;
}

/** Builds the pdfmake document definition for the ABPM report. */
export function buildPdfDocument(
  data: AmbulatoryBloodPressureResult,
  result: GradingResult
): TDocumentDefinitions {
  const classColor =
    result.resultClassification === 'normal'
      ? '#16a34a'
      : result.resultClassification === 'critical'
        ? '#dc2626'
        : result.resultClassification === 'abnormal'
          ? '#d97706'
          : '#4b5563';

  const incomplete = result.flags.find((f) => f.flagId === 'F-INCOMPLETE-REPORT-001');

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'AMBULATORY BLOOD PRESSURE (ABPM) REPORT',
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 10,
      color: '#6b7280',
      bold: true
    },
    footer: (currentPage: number, pageCount: number) => ({
      text: `Page ${currentPage} of ${pageCount} | Generated ${new Date(result.gradedAt).toLocaleString()} | NICE NG136 / BIHS / ESH ABPM`,
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 8,
      color: '#9ca3af'
    }),
    content: [
      {
        text: 'AMBULATORY BLOOD PRESSURE TEST RESULT',
        fontSize: 18,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 4] as Margin
      },
      {
        text: `${monitoringTypeLabel(data.monitoringType)} — ${reportStatusLabel(data.reportStatus)}`,
        fontSize: 12,
        alignment: 'center',
        color: '#4b5563',
        margin: [0, 0, 0, 4] as Margin
      },
      {
        text: `Result classification: ${resultClassificationLabel(result.resultClassification)}`,
        fontSize: 14,
        bold: true,
        alignment: 'center',
        color: classColor,
        margin: [0, 0, 0, 16] as Margin
      },

      ...(incomplete
        ? [
            {
              text: `${incomplete.description} Any result shown is provisional ("at least").`,
              bold: true,
              margin: [0, 0, 0, 16] as Margin
            }
          ]
        : []),

      // Four-axis interpretation grade
      sectionHeader('Interpretation grade (four axes)'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field(
                'A. Result classification',
                resultClassificationLabel(result.resultClassification)
              ),
              field(
                'B. Abnormality severity',
                `${abnormalitySeverityLabel(result.abnormalitySeverity)}${result.reportingCategory ? ` (${result.reportingCategory})` : ''}`
              )
            ],
            [
              field('C. Report completeness', `${result.reportCompletenessPercent}%`),
              field('D. Follow-up urgency', followUpUrgencyLabel(result.followUpUrgency))
            ],
            [
              field('Target timeframe', result.targetTimeframe || 'Incomplete'),
              field('Recommendation', recommendationLabel(result.recommendation))
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 8] as Margin
      },
      {
        text: `Recommended action: ${result.recommendedAction || 'Incomplete'}`,
        margin: [0, 0, 0, 16] as Margin
      },

      // Report identification
      sectionHeader('Report identification'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Reporting clinician', data.reportingClinician || 'N/A'),
              field('Originating request', data.originatingRequestReference || 'N/A')
            ],
            [
              field('Performed date', data.performedDate || 'N/A'),
              field('Reported date', data.reportedDate || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as Margin
      },

      // Recording adequacy
      sectionHeader('Recording adequacy'),
      {
        ul: [
          `Monitoring type: ${monitoringTypeLabel(data.monitoringType)}`,
          `Valid readings: ${data.validReadingsPercent !== null ? `${data.validReadingsPercent}%` : 'N/A'}`,
          `Recording adequate: ${recordingAdequacyLabel(data)}`
        ],
        margin: [0, 0, 0, 16] as Margin
      },

      // Clinical history
      sectionHeader('Clinical history'),
      { text: data.clinicalHistory || 'Not specified', margin: [0, 0, 0, 4] as Margin },
      {
        text: `Comparison: ${data.comparisonWithPrevious || 'None'}`,
        margin: [0, 0, 0, 16] as Margin
      },

      // Average blood pressures
      sectionHeader('Average blood pressures'),
      {
        ul: [
          `Daytime average: ${bp(data.daytimeAverageSystolic, data.daytimeAverageDiastolic)}`,
          `Nighttime average: ${bp(data.nighttimeAverageSystolic, data.nighttimeAverageDiastolic)}`,
          `24-hour average: ${bp(data.twentyFourHourAverageSystolic, data.twentyFourHourAverageDiastolic)}`
        ],
        margin: [0, 0, 0, 16] as Margin
      },

      // Nocturnal dipping
      sectionHeader('Nocturnal dipping'),
      {
        ul: [
          `Nocturnal dip: ${data.nocturnalDipPercent !== null ? `${data.nocturnalDipPercent}%` : 'N/A'}`,
          `Dipper status: ${dipperStatusLabel(data.dipperStatus)}`
        ],
        margin: [0, 0, 0, 16] as Margin
      },

      // Findings
      sectionHeader('Findings'),
      { text: data.findingsNarrative || 'Not specified', margin: [0, 0, 0, 8] as Margin },
      {
        ul: structuredFindingList(data),
        margin: [0, 0, 0, 16] as Margin
      },

      // Impression
      sectionHeader('Impression'),
      { text: data.impression || 'Not specified', margin: [0, 0, 0, 4] as Margin },
      {
        text: `Recommended follow-up: ${data.recommendedFollowUp || 'None'}`,
        margin: [0, 0, 0, 16] as Margin
      },

      // Critical-result communication
      sectionHeader('Critical-result communication'),
      {
        ul: [
          `Communicated: ${data.criticalResultCommunicated ? 'Yes' : 'No'}`,
          `Reported to: ${data.reportedTo || 'N/A'}`,
          `Signed: ${data.signed ? 'Yes' : 'No'}`
        ],
        margin: [0, 0, 0, 16] as Margin
      },

      // Flags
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
                margin: [0, 2, 0, 2] as Margin
              })),
              margin: [0, 0, 0, 16] as Margin
            }
          ]
        : []),

      // Fired rules
      ...(result.firedRules.length > 0
        ? [
            sectionHeader('Fired rules (audit trail)'),
            {
              ul: result.firedRules.map((r) => ({
                text: `[${r.axis}] ${r.ruleId}: ${r.description}`,
                margin: [0, 2, 0, 2] as Margin
              })),
              margin: [0, 0, 0, 16] as Margin
            }
          ]
        : [])
    ],
    defaultStyle: {
      fontSize: 10
    }
  };
}

function structuredFindingList(data: AmbulatoryBloodPressureResult): string[] {
  const list: string[] = [];
  if (data.hypertensionConfirmed) list.push('Hypertension confirmed');
  if (data.whiteCoatEffect) list.push('White-coat effect');
  if (data.maskedHypertension) list.push('Masked hypertension');
  if (data.severeHypertension) list.push('Severe hypertension');
  if (data.nocturnalHypertension) list.push('Nocturnal hypertension');
  if (data.normalStudy) list.push('Normal study');
  if (list.length === 0) list.push('No structured findings');
  return list;
}

function sectionHeader(text: string) {
  return {
    text,
    fontSize: 14,
    bold: true,
    color: '#1f2937',
    margin: [0, 8, 0, 8] as Margin
  };
}

function field(label: string, value: string) {
  return {
    text: [{ text: `${label}: `, bold: true, color: '#6b7280' }, { text: value }],
    margin: [0, 4, 0, 4] as Margin
  };
}
