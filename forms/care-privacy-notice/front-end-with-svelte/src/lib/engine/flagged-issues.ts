import type { AdditionalFlag, AssessmentData } from './types.js';

/** Flags for the practice, highest priority first. */
export function detectAdditionalFlags(data: AssessmentData): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];

  if (data.acknowledgment.checked !== true) {
    flags.push({
      id: 'FLAG-NOACK-001',
      category: 'Acknowledgment not given',
      message: 'The patient has not acknowledged the privacy notice',
      priority: 'high'
    });
  }

  const { practiceName, dpoName, dpoContactDetails } = data.config;
  const missing = [
    { name: 'practice name', value: practiceName },
    { name: 'DPO name', value: dpoName },
    { name: 'DPO contact details', value: dpoContactDetails }
  ].filter((item) => (item.value || '').trim() === '');
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-CONFIG-001',
      category: 'Incomplete practice configuration',
      message: `The notice shown to the patient lacks: ${missing.map((item) => item.name).join(', ')}`,
      priority: 'high'
    });
  }

  const name = (data.acknowledgment.patientName || '').trim();
  if (name.length > 0 && name.length < 3) {
    flags.push({
      id: 'FLAG-NAME-001',
      category: 'Incomplete name',
      message: 'The typed name looks incomplete — please check it',
      priority: 'medium'
    });
  }

  return flags;
}
