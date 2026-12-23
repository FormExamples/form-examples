// Sample assessment data for the clinician dashboard.
//
// Mirrors the SvelteKit dashboard's `src/lib/data.ts` so the two
// implementations show identical demo content when the backend is offline. The
// rows span every input status and care setting.

/** @type {import('./dashboard-types.js').AssessmentRow[]} */
const sampleAssessments = [
  {
    id: '1',
    patientIdentifier: 'GP-448201',
    patientName: 'Osei, Grace',
    careSetting: 'general-practice',
    inputStatus: 'complete',
    flagCount: 0,
    assessedAt: '2026-06-24'
  },
  {
    id: '2',
    patientIdentifier: 'HC-573110',
    patientName: 'Mackenzie, Ian',
    careSetting: 'nhs-health-check',
    inputStatus: 'complete',
    flagCount: 0,
    assessedAt: '2026-06-25'
  },
  {
    id: '3',
    patientIdentifier: 'GP-100517',
    patientName: 'Nowak, Zofia',
    careSetting: 'general-practice',
    inputStatus: 'incomplete',
    flagCount: 1,
    assessedAt: '2026-06-26'
  },
  {
    id: '4',
    patientIdentifier: 'PH-880204',
    patientName: 'Ahmed, Bilal',
    careSetting: 'pharmacy',
    inputStatus: 'complete',
    flagCount: 0,
    assessedAt: '2026-06-26'
  },
  {
    id: '5',
    patientIdentifier: 'HC-573642',
    patientName: 'Fletcher, Rosemary',
    careSetting: 'nhs-health-check',
    inputStatus: 'not-eligible',
    flagCount: 1,
    assessedAt: '2026-06-27'
  },
  {
    id: '6',
    patientIdentifier: 'GP-100639',
    patientName: 'Silva, Marcos',
    careSetting: 'general-practice',
    inputStatus: 'incomplete',
    flagCount: 2,
    assessedAt: '2026-06-27'
  },
  {
    id: '7',
    patientIdentifier: 'PH-880351',
    patientName: 'Byrne, Aoife',
    careSetting: 'pharmacy',
    inputStatus: 'complete',
    flagCount: 1,
    assessedAt: '2026-06-28'
  }
];

export { sampleAssessments };
