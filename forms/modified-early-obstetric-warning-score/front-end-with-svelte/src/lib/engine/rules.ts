import type { AssessmentData, FiredRule } from './types.js';

// NHS Modified Early Obstetric Warning Score (MEOWS) physiological trigger rules.
export const MEOWS_ITEMS = [
  ['obs', 'respiratoryRate', 'respiratory rate'],
  ['obs', 'oxygenSaturation', 'oxygen saturation (SpO2)'],
  ['obs', 'temperatureC', 'temperature'],
  ['obs', 'heartRate', 'heart rate'],
  ['obs', 'systolicBp', 'systolic blood pressure'],
  ['obs', 'diastolicBp', 'diastolic blood pressure'],
  ['neuro', 'neuroResponse', 'neurological response (AVPU)'],
  ['obstetric', 'proteinuria', 'urine proteinuria'],
  ['obstetric', 'painScore', 'pain score'],
  ['obstetric', 'lochiaAbnormal', 'abnormal lochia'],
  ['obstetric', 'looksUnwell', 'looks unwell']
];

export function evaluateMeows(data: Partial<AssessmentData>) {
  const d = data || {};
  const obs = d.obs || ({} as Partial<AssessmentData['obs']>);
  const neuro = d.neuro || ({} as Partial<AssessmentData['neuro']>);
  const ob = d.obstetric || ({} as Partial<AssessmentData['obstetric']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let redCount = 0;
  let yellowCount = 0;

  function addTrigger(id: string, level: string, cat: string, desc: string) {
    const pts = level === 'red' ? 2 : 1;
    if (level === 'red') redCount += 1;
    else yellowCount += 1;
    firedRules.push({
      id,
      instrument: 'meows-parameter',
      points: pts,
      band: level,
      category: cat,
      description: desc
    });
  }

  if (obs.respiratoryRate === null || obs.respiratoryRate === undefined)
    missingItems.push('respiratory rate');
  else if (obs.respiratoryRate < 10 || obs.respiratoryRate >= 30)
    addTrigger(
      'R-MEOWS-RR-RED',
      'red',
      'respiration',
      `Respiratory rate ${obs.respiratoryRate}/min in RED zone (<10 or >=30).`
    );
  else if (obs.respiratoryRate >= 21)
    addTrigger(
      'R-MEOWS-RR-YEL',
      'yellow',
      'respiration',
      `Respiratory rate ${obs.respiratoryRate}/min in YELLOW zone (21-29).`
    );

  if (obs.oxygenSaturation === null || obs.oxygenSaturation === undefined)
    missingItems.push('oxygen saturation');
  else if (obs.oxygenSaturation < 95)
    addTrigger(
      'R-MEOWS-SPO2-RED',
      'red',
      'oxygenation',
      `SpO2 ${obs.oxygenSaturation}% in RED zone (<95%).`
    );

  if (obs.temperatureC === null || obs.temperatureC === undefined) missingItems.push('temperature');
  else if (obs.temperatureC < 35.0 || obs.temperatureC >= 38.0)
    addTrigger(
      'R-MEOWS-TEMP-RED',
      'red',
      'temperature',
      `Temperature ${obs.temperatureC} C in RED zone (<35.0 or >=38.0).`
    );
  else if (obs.temperatureC < 36.0 || obs.temperatureC >= 37.5)
    addTrigger(
      'R-MEOWS-TEMP-YEL',
      'yellow',
      'temperature',
      `Temperature ${obs.temperatureC} C in YELLOW zone.`
    );

  if (obs.heartRate === null || obs.heartRate === undefined) missingItems.push('heart rate');
  else if (obs.heartRate < 40 || obs.heartRate >= 120)
    addTrigger(
      'R-MEOWS-HR-RED',
      'red',
      'circulation',
      `Heart rate ${obs.heartRate} bpm in RED zone (<40 or >=120).`
    );
  else if (obs.heartRate < 50 || obs.heartRate >= 100)
    addTrigger(
      'R-MEOWS-HR-YEL',
      'yellow',
      'circulation',
      `Heart rate ${obs.heartRate} bpm in YELLOW zone.`
    );

  if (obs.systolicBp === null || obs.systolicBp === undefined) missingItems.push('systolic BP');
  else if (obs.systolicBp < 90 || obs.systolicBp >= 160)
    addTrigger(
      'R-MEOWS-SBP-RED',
      'red',
      'blood-pressure',
      `Systolic BP ${obs.systolicBp} mmHg in RED zone (<90 or >=160).`
    );
  else if (obs.systolicBp <= 100 || obs.systolicBp >= 150)
    addTrigger(
      'R-MEOWS-SBP-YEL',
      'yellow',
      'blood-pressure',
      `Systolic BP ${obs.systolicBp} mmHg in YELLOW zone (90-100 or 150-159).`
    );

  if (obs.diastolicBp === null || obs.diastolicBp === undefined) missingItems.push('diastolic BP');
  else if (obs.diastolicBp >= 100)
    addTrigger(
      'R-MEOWS-DBP-RED',
      'red',
      'blood-pressure',
      `Diastolic BP ${obs.diastolicBp} mmHg in RED zone (>=100).`
    );
  else if (obs.diastolicBp >= 90)
    addTrigger(
      'R-MEOWS-DBP-YEL',
      'yellow',
      'blood-pressure',
      `Diastolic BP ${obs.diastolicBp} mmHg in YELLOW zone (90-99).`
    );

  if (!neuro.neuroResponse) missingItems.push('neurological response');
  else if (neuro.neuroResponse === 'pain' || neuro.neuroResponse === 'unresponsive')
    addTrigger(
      'R-MEOWS-AVPU-RED',
      'red',
      'neurology',
      `Neurological response (${neuro.neuroResponse}) in RED zone.`
    );
  else if (neuro.neuroResponse === 'voice')
    addTrigger(
      'R-MEOWS-AVPU-YEL',
      'yellow',
      'neurology',
      'Neurological response (voice) in YELLOW zone.'
    );

  if (!ob.proteinuria) missingItems.push('proteinuria');
  else if (ob.proteinuria === '2-plus-or-more')
    addTrigger(
      'R-MEOWS-PROT-YEL',
      'yellow',
      'pre-eclampsia',
      'Proteinuria ++ or greater in YELLOW zone.'
    );

  if (!ob.painScore) missingItems.push('pain score');
  else if (ob.painScore === '2-3-severe')
    addTrigger(
      'R-MEOWS-PAIN-YEL',
      'yellow',
      'maternal-symptom',
      'Moderate-to-severe pain (2-3) in YELLOW zone.'
    );

  if (!ob.lochiaAbnormal) missingItems.push('abnormal lochia');
  else if (ob.lochiaAbnormal === 'yes')
    addTrigger(
      'R-MEOWS-LOCHIA-YEL',
      'yellow',
      'maternal-symptom',
      'Abnormal or offensive lochia / heavy bleeding in YELLOW zone.'
    );
  if (!ob.looksUnwell) missingItems.push('looks unwell');
  else if (ob.looksUnwell === 'yes')
    addTrigger(
      'R-MEOWS-UNWELL-YEL',
      'yellow',
      'maternal-symptom',
      'Woman looks clinically unwell in YELLOW zone.'
    );

  return { redCount, yellowCount, score: redCount * 2 + yellowCount, firedRules, missingItems };
}
