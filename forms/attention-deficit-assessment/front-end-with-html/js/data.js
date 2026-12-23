// Sample patient data for the clinician dashboard.
//
// Mirrors the SvelteKit dashboard's `src/lib/data.ts` so the two
// implementations show identical demo content when the backend is offline.
// Twelve realistic rows: spans both screening results, with
// comorbidities populated for a subset; NHS numbers in the canonical
// "NNN NNN NNNN" display form.

/** @type {import('./types.js').PatientRow[]} */
const samplePatients = [
  {
    id: '1',
    nhsNumber: '943 476 5919',
    patientName: 'Smith, John',
    asrsScore: 52,
    classification: 'highly-consistent',
    shadedCount: 6,
    comorbidities: 'Anxiety, Depression'
  },
  {
    id: '2',
    nhsNumber: '721 938 4102',
    patientName: 'Patel, Priya',
    asrsScore: 34,
    classification: 'highly-consistent',
    shadedCount: 5,
    comorbidities: 'None'
  },
  {
    id: '3',
    nhsNumber: '384 615 7230',
    patientName: 'Jones, Margaret',
    asrsScore: 18,
    classification: 'unlikely',
    shadedCount: 1,
    comorbidities: 'Sleep disorder'
  },
  {
    id: '4',
    nhsNumber: '512 847 9063',
    patientName: 'Williams, David',
    asrsScore: 42,
    classification: 'highly-consistent',
    shadedCount: 5,
    comorbidities: 'Substance use'
  },
  {
    id: '5',
    nhsNumber: '167 293 8451',
    patientName: 'Brown, Sarah',
    asrsScore: 58,
    classification: 'highly-consistent',
    shadedCount: 6,
    comorbidities: 'Anxiety, ASD'
  },
  {
    id: '6',
    nhsNumber: '835 162 4097',
    patientName: 'Taylor, James',
    asrsScore: 12,
    classification: 'unlikely',
    shadedCount: 0,
    comorbidities: 'None'
  },
  {
    id: '7',
    nhsNumber: '294 708 5316',
    patientName: 'Davies, Helen',
    asrsScore: 26,
    classification: 'unlikely',
    shadedCount: 3,
    comorbidities: 'Depression'
  },
  {
    id: '8',
    nhsNumber: '608 341 2975',
    patientName: 'Wilson, Robert',
    asrsScore: 38,
    classification: 'highly-consistent',
    shadedCount: 5,
    comorbidities: 'None'
  },
  {
    id: '9',
    nhsNumber: '473 926 1084',
    patientName: 'Evans, Catherine',
    asrsScore: 48,
    classification: 'highly-consistent',
    shadedCount: 5,
    comorbidities: 'Anxiety, Learning disability'
  },
  {
    id: '10',
    nhsNumber: '159 684 7302',
    patientName: 'Thomas, Michael',
    asrsScore: 22,
    classification: 'unlikely',
    shadedCount: 2,
    comorbidities: 'None'
  },
  {
    id: '11',
    nhsNumber: '742 051 3896',
    patientName: 'Robinson, Emma',
    asrsScore: 30,
    classification: 'highly-consistent',
    shadedCount: 4,
    comorbidities: 'Anxiety'
  },
  {
    id: '12',
    nhsNumber: '386 219 5740',
    patientName: 'Clark, George',
    asrsScore: 56,
    classification: 'highly-consistent',
    shadedCount: 6,
    comorbidities: 'Depression, Substance use'
  }
];

export { samplePatients };
