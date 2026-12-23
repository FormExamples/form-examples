import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { Certificate, ValidationReport } from '#lib/engine/types.js';
import {
  diseaseLabel,
  validityPeriodLabel,
  validityStatusLabel,
  calculateAge
} from '#lib/engine/utils.js';

export function buildPdfDocument(
  data: Certificate,
  result: ValidationReport
): TDocumentDefinitions {
  const age = calculateAge(data.patientBirthDate);

  return {
    pageSize: 'A4',
    pageMargins: [40, 60, 40, 60],
    header: {
      text: 'INTERNATIONAL CERTIFICATE OF VACCINATION OR PROPHYLAXIS',
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 9,
      color: '#6b7280',
      bold: true
    },
    footer: (currentPage: number, pageCount: number) => ({
      text: `Page ${currentPage} of ${pageCount} | Validated ${new Date().toLocaleString()}`,
      alignment: 'center',
      margin: [0, 20, 0, 0],
      fontSize: 8,
      color: '#9ca3af'
    }),
    content: [
      {
        text: `Overall validity: ${validityStatusLabel(result.validityStatus)}`,
        fontSize: 22,
        bold: true,
        alignment: 'center',
        margin: [0, 0, 0, 16]
      },

      sectionHeader('Vaccinee'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Name', `${data.patientGivenName} ${data.patientFamilyName}`),
              field('DOB', `${data.patientBirthDate}${age ? ` (Age ${age})` : ''}`)
            ],
            [
              field('Sex', data.patientSex || 'N/A'),
              field('Nationality', data.patientNationalityAlpha3 || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      sectionHeader('Centre & clinician'),
      {
        table: {
          widths: ['*', '*'],
          body: [
            [
              field('Centre', `${data.centreName} (${data.centreCountryAlpha3})`),
              field('Clinician', data.clinicianName || 'N/A')
            ]
          ]
        },
        layout: 'lightHorizontalLines',
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      sectionHeader('Vaccination entry'),
      {
        ul: [
          `${diseaseLabel(data.entryDisease)} — ${data.entryVaccineName || '—'}`,
          `Vaccinated ${data.entryVaccinationDate || '—'}`,
          `Manufacturer ${data.entryManufacturer || '—'}, batch ${data.entryBatchNumber || '—'}`,
          `Clinician signature: ${data.entryClinicianSignature ? 'recorded' : 'MISSING'}`,
          `Validity period: ${validityPeriodLabel(result.validFrom, result.validUntil)}`,
          ...(data.medicalWaiver === 'yes'
            ? [`Medical waiver: ${data.medicalWaiverReason || 'no reason recorded'}`]
            : [])
        ],
        margin: [0, 0, 0, 16] as [number, number, number, number]
      },

      ...(result.firedRules.length > 0
        ? [
            sectionHeader('Fired rules'),
            {
              ul: result.firedRules.map((r) => ({
                text: `[${r.severity.toUpperCase()}] ${r.code}: ${r.message}`,
                color: r.severity === 'error' ? '#dc2626' : '#d97706',
                margin: [0, 2, 0, 2] as [number, number, number, number]
              })),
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
