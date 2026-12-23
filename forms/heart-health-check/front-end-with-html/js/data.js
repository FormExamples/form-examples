// Sample patient data for the clinician dashboard.
//
// Mirrors the SvelteKit dashboard's `src/lib/data.ts` so the two
// implementations show identical demo content when the backend is offline.
// Twelve realistic rows: complete and incomplete QRISK3 inputs, both sexes, a
// range of ages 39-73, and flag counts from 0 to 6. NHS numbers in canonical "NNN NNN NNNN" form.

/** @type {import('./types.js').PatientRow[]} */
const samplePatients = [
  {
    id: '1',
    nhsNumber: '943 476 5919',
    patientName: 'Smith, John',
    age: 62,
    sex: 'male',
    inputStatus: 'complete',
    flagCount: 3,
    submittedDate: '2026-03-01'
  },
  {
    id: '2',
    nhsNumber: '721 938 4102',
    patientName: 'Patel, Priya',
    age: 55,
    sex: 'female',
    inputStatus: 'complete',
    flagCount: 2,
    submittedDate: '2026-03-05'
  },
  {
    id: '3',
    nhsNumber: '384 615 7230',
    patientName: 'Jones, Margaret',
    age: 48,
    sex: 'female',
    inputStatus: 'complete',
    flagCount: 0,
    submittedDate: '2026-03-08'
  },
  {
    id: '4',
    nhsNumber: '512 847 9063',
    patientName: 'Williams, David',
    age: 71,
    sex: 'male',
    inputStatus: 'incomplete',
    flagCount: 5,
    submittedDate: '2026-02-18'
  },
  {
    id: '5',
    nhsNumber: '167 293 8451',
    patientName: 'Brown, Sarah',
    age: 44,
    sex: 'female',
    inputStatus: 'complete',
    flagCount: 0,
    submittedDate: '2026-03-10'
  },
  {
    id: '6',
    nhsNumber: '835 162 4097',
    patientName: 'Taylor, James',
    age: 58,
    sex: 'male',
    inputStatus: 'complete',
    flagCount: 2,
    submittedDate: '2026-03-06'
  },
  {
    id: '7',
    nhsNumber: '294 708 5316',
    patientName: 'Davies, Helen',
    age: 67,
    sex: 'female',
    inputStatus: 'incomplete',
    flagCount: 4,
    submittedDate: '2026-02-28'
  },
  {
    id: '8',
    nhsNumber: '608 341 2975',
    patientName: 'Wilson, Robert',
    age: 52,
    sex: 'male',
    inputStatus: 'complete',
    flagCount: 1,
    submittedDate: '2026-03-02'
  },
  {
    id: '9',
    nhsNumber: '473 926 1084',
    patientName: 'Evans, Catherine',
    age: 39,
    sex: 'female',
    inputStatus: 'incomplete',
    flagCount: 1,
    submittedDate: '2026-03-09'
  },
  {
    id: '10',
    nhsNumber: '159 684 7302',
    patientName: 'Thomas, Michael',
    age: 65,
    sex: 'male',
    inputStatus: 'complete',
    flagCount: 4,
    submittedDate: '2026-02-20'
  },
  {
    id: '11',
    nhsNumber: '742 051 3896',
    patientName: 'Robinson, Emma',
    age: 50,
    sex: 'female',
    inputStatus: 'complete',
    flagCount: 1,
    submittedDate: '2026-03-07'
  },
  {
    id: '12',
    nhsNumber: '386 219 5740',
    patientName: 'Clark, George',
    age: 73,
    sex: 'male',
    inputStatus: 'complete',
    flagCount: 6,
    submittedDate: '2026-02-15'
  }
];

export { samplePatients };
