// Casualty Card Form — NEWS2 (National Early Warning Score 2) calculator.
//
// Pure scoring engine, mirrors `src/lib/engine/news2-calculator.ts`.
// Attaches public symbols to `window.CasualtyCardForm`.

function scoreRespiratoryRate(rr) {
  if (rr === null || rr === undefined || rr === '') {
    return { parameter: 'Respiratory Rate', value: 'N/A', score: null };
  }
  let score = 0;
  if (rr <= 8) score = 3;
  else if (rr <= 11) score = 1;
  else if (rr <= 20) score = 0;
  else if (rr <= 24) score = 2;
  else score = 3;
  return { parameter: 'Respiratory Rate', value: `${rr} /min`, score };
}

function scoreOxygenSaturation(spo2) {
  if (spo2 === null || spo2 === undefined || spo2 === '') {
    return { parameter: 'SpO2 (Scale 1)', value: 'N/A', score: null };
  }
  let score = 0;
  if (spo2 <= 91) score = 3;
  else if (spo2 <= 93) score = 2;
  else if (spo2 <= 95) score = 1;
  else score = 0;
  return { parameter: 'SpO2 (Scale 1)', value: `${spo2}%`, score };
}

function scoreSystolicBP(sbp) {
  if (sbp === null || sbp === undefined || sbp === '') {
    return { parameter: 'Systolic BP', value: 'N/A', score: null };
  }
  let score = 0;
  if (sbp <= 90) score = 3;
  else if (sbp <= 100) score = 2;
  else if (sbp <= 110) score = 1;
  else if (sbp <= 219) score = 0;
  else score = 3;
  return { parameter: 'Systolic BP', value: `${sbp} mmHg`, score };
}

function scorePulse(hr) {
  if (hr === null || hr === undefined || hr === '') {
    return { parameter: 'Pulse', value: 'N/A', score: null };
  }
  let score = 0;
  if (hr <= 40) score = 3;
  else if (hr <= 50) score = 1;
  else if (hr <= 90) score = 0;
  else if (hr <= 110) score = 1;
  else if (hr <= 130) score = 2;
  else score = 3;
  return { parameter: 'Pulse', value: `${hr} bpm`, score };
}

function scoreConsciousness(level) {
  if (level === '' || level == null) {
    return { parameter: 'Consciousness', value: 'N/A', score: null };
  }
  return { parameter: 'Consciousness', value: level, score: level === 'alert' ? 0 : 3 };
}

function scoreTemperature(temp) {
  if (temp === null || temp === undefined || temp === '') {
    return { parameter: 'Temperature', value: 'N/A', score: null };
  }
  let score = 0;
  if (temp <= 35.0) score = 3;
  else if (temp <= 36.0) score = 1;
  else if (temp <= 38.0) score = 0;
  else if (temp <= 39.0) score = 1;
  else score = 2;
  return { parameter: 'Temperature', value: `${temp} \u00B0C`, score };
}

function scoreSupplementalOxygen(supplemental) {
  if (supplemental === '' || supplemental == null) {
    return { parameter: 'Supplemental O2', value: 'N/A', score: null };
  }
  return supplemental === 'yes'
    ? { parameter: 'Supplemental O2', value: 'Yes', score: 2 }
    : { parameter: 'Supplemental O2', value: 'No', score: 0 };
}

function determineClinicalResponse(totalScore, hasAnySingleScore3) {
  if (totalScore >= 7) return 'high';
  if (totalScore >= 5) return 'medium';
  if (hasAnySingleScore3) return 'low-medium';
  return 'low';
}

function calculateNEWS2(vitals) {
  const parameterScores = [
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

export { calculateNEWS2 };
