import type { AssessmentData, FiredRule } from './types.js';

export function evaluateScore(data: Partial<AssessmentData>) {
  const d = data || {};
  const vaers = d.vaers || ({} as Partial<AssessmentData['vaers']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];
  let rawScore = 0;

  {
    const val = String(vaers.lifeThreateningOrDeath ?? '');
    if (!val) missingItems.push('Life-threatening illness, anaphylaxis, or death');
    else if (val === 'yes') {
      rawScore += 5;
      firedRules.push({
        id: 'R-VAERS-LIFE',
        instrument: 'us-cdc-vaers',
        points: 5,
        band: '',
        category: 'serious-ae',
        description: 'Life-threatening adverse event or death (+5).'
      });
    }
  }
  {
    const val = String(vaers.hospitalizationOrDisability ?? '');
    if (!val)
      missingItems.push(
        'Inpatient hospitalization, prolonged hospitalization, permanent disability, or congenital anomaly'
      );
    else if (val === 'yes') {
      rawScore += 4;
      firedRules.push({
        id: 'R-VAERS-HOSP',
        instrument: 'us-cdc-vaers',
        points: 4,
        band: '',
        category: 'serious-ae',
        description: 'Hospitalization, permanent disability, or congenital anomaly (+4).'
      });
    }
  }
  {
    const val = String(vaers.erOrDoctorVisit ?? '');
    if (!val) missingItems.push('Required emergency department or urgent clinic visit');
    else if (val === 'yes') {
      rawScore += 2;
      firedRules.push({
        id: 'R-VAERS-ED',
        instrument: 'us-cdc-vaers',
        points: 2,
        band: '',
        category: 'medical-care',
        description: 'Required ED or urgent medical visit (+2).'
      });
    }
  }
  {
    const val = String(vaers.reportableTableEvent ?? '');
    if (!val)
      missingItems.push(
        'Event in the VAERS Table of Reportable Events within its time interval, or a package-insert contraindication to further doses'
      );
    else if (val === 'yes') {
      firedRules.push({
        id: 'R-VAERS-RPT',
        instrument: 'us-cdc-vaers',
        points: 0,
        band: '',
        category: 'mandatory-report',
        description: 'Legally reportable event (42 U.S.C. 300aa-25(b)).'
      });
    }
  }
  {
    const val = String(vaers.vaccineLotRecorded ?? '');
    if (!val)
      missingItems.push('Vaccine manufacturer, brand, lot number, and anatomical site recorded');
    else if (val === 'no') {
      rawScore += 1;
      firedRules.push({
        id: 'R-VAERS-LOT',
        instrument: 'us-cdc-vaers',
        points: 1,
        band: '',
        category: 'traceability',
        description: 'Missing vaccine lot/site traceability (+1).'
      });
    }
  }
  const totalScore = rawScore;
  return { rawScore, totalScore, firedRules, missingItems };
}
