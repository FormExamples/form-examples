// Sample patient data for the clinician dashboard.
//
// Mirrors the SvelteKit dashboard's `src/lib/data.ts` so the two
// implementations show identical demo content when the backend is offline.
// Twelve realistic rows: spans both sides of the PCL-5 cut-off, with a mix
// of probable DSM-5 diagnoses and ongoing-trauma flags. NHS numbers in the
// canonical "NNN NNN NNNN" display form.
//
// Provisional PTSD cut-off: a total of 33 or more.

/** @type {import('./types.js').PatientRow[]} */
const samplePatients = [
  {
    id: '1',
    nhsNumber: '943 476 5919',
    patientName: 'Smith, Jane',
    pcl5Score: 12,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: false
  },
  {
    id: '2',
    nhsNumber: '721 938 4102',
    patientName: 'Patel, Priya',
    pcl5Score: 27,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: false
  },
  {
    id: '3',
    nhsNumber: '384 615 7230',
    patientName: 'Jones, Margaret',
    pcl5Score: 35,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: false
  },
  {
    id: '4',
    nhsNumber: '512 847 9063',
    patientName: 'Williams, David',
    pcl5Score: 8,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: false
  },
  {
    id: '5',
    nhsNumber: '167 293 8451',
    patientName: 'Brown, Sarah',
    pcl5Score: 62,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: true
  },
  {
    id: '6',
    nhsNumber: '835 162 4097',
    patientName: 'Taylor, James',
    pcl5Score: 18,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: false
  },
  {
    id: '7',
    nhsNumber: '294 708 5316',
    patientName: 'Davies, Helen',
    pcl5Score: 54,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: true
  },
  {
    id: '8',
    nhsNumber: '608 341 2975',
    patientName: 'Wilson, Robert',
    pcl5Score: 30,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: false
  },
  {
    id: '9',
    nhsNumber: '473 926 1084',
    patientName: 'Evans, Catherine',
    pcl5Score: 37,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: false
  },
  {
    id: '10',
    nhsNumber: '159 684 7302',
    patientName: 'Thomas, Michael',
    pcl5Score: 22,
    severityCategory: 'Below cut-off',
    probableDsm5Diagnosis: false,
    ongoingTraumaFlag: true
  },
  {
    id: '11',
    nhsNumber: '742 051 3896',
    patientName: 'Robinson, Emma',
    pcl5Score: 44,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: false
  },
  {
    id: '12',
    nhsNumber: '386 219 5740',
    patientName: 'Clark, George',
    pcl5Score: 71,
    severityCategory: 'At or above cut-off',
    probableDsm5Diagnosis: true,
    ongoingTraumaFlag: true
  }
];

export { samplePatients };
