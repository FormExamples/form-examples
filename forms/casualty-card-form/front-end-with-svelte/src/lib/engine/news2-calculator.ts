import type { VitalSigns, NEWS2Result, NEWS2ParameterScore, NEWS2ClinicalResponse } from './types';

function scoreRespiratoryRate(rr: number | null): NEWS2ParameterScore {
  if (rr === null || rr === undefined)
    return { parameter: 'Respiratory Rate', value: 'N/A', score: null };
  let score: number;
  if (rr <= 8) score = 3;
  else if (rr <= 11) score = 1;
  else if (rr <= 20) score = 0;
  else if (rr <= 24) score = 2;
  else score = 3;
  return { parameter: 'Respiratory Rate', value: `${rr} /min`, score };
}

function scoreOxygenSaturation(spo2: number | null): NEWS2ParameterScore {
  if (spo2 === null || spo2 === undefined)
    return { parameter: 'SpO2 (Scale 1)', value: 'N/A', score: null };
  let score: number;
  if (spo2 <= 91) score = 3;
  else if (spo2 <= 93) score = 2;
  else if (spo2 <= 95) score = 1;
  else score = 0;
  return { parameter: 'SpO2 (Scale 1)', value: `${spo2}%`, score };
}

function scoreSystolicBP(sbp: number | null): NEWS2ParameterScore {
  if (sbp === null || sbp === undefined)
    return { parameter: 'Systolic BP', value: 'N/A', score: null };
  let score: number;
  if (sbp <= 90) score = 3;
  else if (sbp <= 100) score = 2;
  else if (sbp <= 110) score = 1;
  else if (sbp <= 219) score = 0;
  else score = 3;
  return { parameter: 'Systolic BP', value: `${sbp} mmHg`, score };
}

function scorePulse(hr: number | null): NEWS2ParameterScore {
  if (hr === null || hr === undefined) return { parameter: 'Pulse', value: 'N/A', score: null };
  let score: number;
  if (hr <= 40) score = 3;
  else if (hr <= 50) score = 1;
  else if (hr <= 90) score = 0;
  else if (hr <= 110) score = 1;
  else if (hr <= 130) score = 2;
  else score = 3;
  return { parameter: 'Pulse', value: `${hr} bpm`, score };
}

function scoreConsciousness(level: string): NEWS2ParameterScore {
  if (level === '' || level === undefined)
    return { parameter: 'Consciousness', value: 'N/A', score: null };
  return { parameter: 'Consciousness', value: level, score: level === 'alert' ? 0 : 3 };
}

function scoreTemperature(temp: number | null): NEWS2ParameterScore {
  if (temp === null || temp === undefined)
    return { parameter: 'Temperature', value: 'N/A', score: null };
  let score: number;
  if (temp <= 35.0) score = 3;
  else if (temp <= 36.0) score = 1;
  else if (temp <= 38.0) score = 0;
  else if (temp <= 39.0) score = 1;
  else score = 2;
  return { parameter: 'Temperature', value: `${temp} °C`, score };
}

function scoreSupplementalOxygen(supplemental: string): NEWS2ParameterScore {
  if (supplemental === '' || supplemental === undefined)
    return { parameter: 'Supplemental O2', value: 'N/A', score: null };
  return supplemental === 'yes'
    ? { parameter: 'Supplemental O2', value: 'Yes', score: 2 }
    : { parameter: 'Supplemental O2', value: 'No', score: 0 };
}

function determineClinicalResponse(
  totalScore: number,
  hasAnySingleScore3: boolean
): NEWS2ClinicalResponse {
  if (totalScore >= 7) return 'high';
  if (totalScore >= 5) return 'medium';
  if (hasAnySingleScore3) return 'low-medium';
  return 'low';
}

export function calculateNEWS2(vitals: VitalSigns): NEWS2Result {
  const parameterScores: NEWS2ParameterScore[] = [
    scoreRespiratoryRate(vitals.respiratoryRate),
    scoreOxygenSaturation(vitals.oxygenSaturation),
    scoreSystolicBP(vitals.systolicBP),
    scorePulse(vitals.heartRate),
    scoreConsciousness(vitals.consciousnessLevel),
    scoreTemperature(vitals.temperature),
    scoreSupplementalOxygen(vitals.supplementalOxygen)
  ];

  const complete = parameterScores.every((p) => p.score !== null);
  // Every score is 0 or more, so while an observation is missing this is the
  // lowest total still possible.
  const lowestTotal = parameterScores.reduce((sum, p) => sum + (p.score ?? 0), 0);
  const hasAnySingleScore3 = parameterScores.some((p) => p.score === 3);
  const lowestResponse = determineClinicalResponse(lowestTotal, hasAnySingleScore3);

  // An unrecorded observation is not a normal one: "low" is given only for a full
  // set. A response the recorded observations already call for is kept.
  const withheld = !complete && lowestResponse === 'low';

  return {
    totalScore: withheld ? null : lowestTotal,
    parameterScores,
    clinicalResponse: withheld ? '' : lowestResponse,
    hasAnySingleScore3,
    complete
  };
}
