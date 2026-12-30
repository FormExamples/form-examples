import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const bundle = d.bundle || ({} as Partial<AssessmentData['bundle']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(bundle.oxygenGiven ?? '');
    if (!val)
      missingItems.push(
        '1. Oxygen titrated to target SpO2 (94\u201398% or 88\u201392% if CO2 retainer)'
      );
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-O2',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'give',
        description: 'Target oxygen delivered within 1 hour (+1).'
      });
    } else if (val === 'not-applicable') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-O2',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'give',
        description: 'Room-air target SpO2 maintained without O2 (+1).'
      });
    }
  }
  {
    const val = String(bundle.bloodCulturesTaken ?? '');
    if (!val)
      missingItems.push('2. Blood cultures (+ source cultures) obtained before antibiotics');
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-CULT',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'take',
        description: 'Blood cultures taken within 1 hour (+1).'
      });
    }
  }
  {
    const val = String(bundle.ivAntibioticsGiven ?? '');
    if (!val) missingItems.push('3. Broad-spectrum IV antibiotics administered within 1 hour');
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-ABX',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'give',
        description: 'IV antibiotics administered within 1 hour (+1).'
      });
    }
  }
  {
    const val = String(bundle.ivFluidsStarted ?? '');
    if (!val)
      missingItems.push('4. IV fluid resuscitation bolus started (if hypotensive / lactate >=2)');
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-FLUID',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'give',
        description: 'IV fluid challenge administered (+1).'
      });
    } else if (val === 'not-applicable') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-FLUID',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'give',
        description: 'Normotensive / lactate <2 / fluid-restricted (+1).'
      });
    }
  }
  {
    const val = String(bundle.lactateMeasured ?? '');
    if (!val) missingItems.push('5. Serial venous/arterial lactate and FBC/U&E measured');
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-LACT',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'take',
        description: 'Serum lactate measured within 1 hour (+1).'
      });
    }
  }
  {
    const val = String(bundle.urineOutputMonitored ?? '');
    if (!val) missingItems.push('6. Accurate hourly urine output monitoring commenced');
    else if (val === 'completed') {
      rawScore += 1;
      firedRules.push({
        id: 'R-SEP6-URINE',
        instrument: 'sepsis-six',
        points: 1,
        band: '',
        category: 'take',
        description: 'Hourly urine output monitoring established (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
