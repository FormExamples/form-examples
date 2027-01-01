import type { AssessmentData, FiredRule } from './types.js';

const ALLOWED_PRIMARY = [
  'viability',
  'dating',
  'nuchal-translucency',
  'anomaly',
  'growth',
  'doppler',
  'cervical-length',
  'placental-location',
  'other'
];

export function hasCriticalFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(
    r.ectopicPregnancy === true ||
    r.absentCardiacActivity === true ||
    r.vasaPraevia === true ||
    r.absentReversedDoppler === true
  );
}

export function hasMajorFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(
    r.placentaPraevia === true || r.fetalGrowthRestriction === true || r.structuralAnomaly === true
  );
}

export function hasModerateFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(r.oligohydramnios === true || r.shortenedCervix === true);
}

export function hasMinorFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(r.breechPresentation === true);
}

// Why a scan with no recorded finding still cannot be called normal.
export function inadequacy(r: AssessmentData | Partial<AssessmentData>) {
  const reasons: string[] = [];
  if (r.scanAdequacy === 'limited') reasons.push('limited views');
  if (r.scanAdequacy === 'non-diagnostic') reasons.push('non-diagnostic');
  if (r.reportStatus === 'cancelled') reasons.push('report cancelled');
  if (r.fetalCount === 0) reasons.push('no fetus recorded');
  return reasons;
}

export function missingRequired(r: Partial<AssessmentData>): string[] {
  const missing: string[] = [];
  if (!ALLOWED_PRIMARY.includes(String(r.scanType || ''))) missing.push('scanType');
  if (!String(r.reportStatus || '').trim()) missing.push('reportStatus');
  if (!String(r.scanAdequacy || '').trim()) missing.push('scanAdequacy');
  if (!String(r.findingsNarrative || '').trim()) missing.push('findingsNarrative');
  if (!String(r.impression || '').trim()) missing.push('impression');
  return missing;
}

export function classifyResult(r: Partial<AssessmentData>) {
  const firedRules: FiredRule[] = [];
  const missing = missingRequired(r);
  if (hasCriticalFinding(r)) {
    firedRules.push({
      id: 'R-CLASS-CRITICAL-01',
      instrument: 'result-classification',
      points: 3,
      band: 'critical',
      category: 'classification',
      description:
        'Critical obstetric ultrasound finding (suspected ectopic pregnancy, absent fetal cardiac activity, vasa praevia, or absent/reversed end-diastolic Doppler flow).'
    });
    return { resultClassification: 'critical', firedRules };
  }
  if (hasMajorFinding(r) || hasModerateFinding(r) || hasMinorFinding(r)) {
    firedRules.push({
      id: 'R-CLASS-ABNORMAL-01',
      instrument: 'result-classification',
      points: 2,
      band: 'abnormal',
      category: 'classification',
      description: 'Structured abnormal finding recorded.'
    });
    return { resultClassification: 'abnormal', firedRules };
  }
  if (inadequacy(r).length > 0) {
    firedRules.push({
      id: 'R-CLASS-INCONCLUSIVE-01',
      instrument: 'result-classification',
      points: 1,
      band: 'inconclusive',
      category: 'classification',
      description: 'Inadequate or non-diagnostic examination limits exclusion of pathology.'
    });
    return { resultClassification: 'inconclusive', firedRules };
  }
  if (missing.length > 0) {
    return { resultClassification: '', firedRules };
  }
  firedRules.push({
    id: 'R-CLASS-NORMAL-01',
    instrument: 'result-classification',
    points: 0,
    band: 'normal',
    category: 'classification',
    description: 'Adequate examination with no significant abnormality identified.'
  });
  return { resultClassification: 'normal', firedRules };
}

export function gradeSeverity(r: Partial<AssessmentData>, classification: string) {
  const firedRules: FiredRule[] = [];
  if (!classification) {
    return {
      abnormalitySeverity: '',
      reportingCategory: String(r.reportingCategory || ''),
      firedRules
    };
  }
  if (hasCriticalFinding(r) || hasMajorFinding(r)) {
    const desc = hasCriticalFinding(r)
      ? 'Critical obstetric ultrasound finding (suspected ectopic pregnancy, absent fetal cardiac activity, vasa praevia, or absent/reversed end-diastolic Doppler flow).'
      : 'Major obstetric abnormality (placenta praevia, fetal growth restriction, or structural fetal anomaly).';
    firedRules.push({
      id: 'R-SEV-MAJOR-01',
      instrument: 'abnormality-severity',
      points: 3,
      band: 'major',
      category: 'severity',
      description: desc
    });
    return {
      abnormalitySeverity: 'major',
      reportingCategory: String(r.reportingCategory || 'Major / critical finding'),
      firedRules
    };
  }
  if (hasModerateFinding(r)) {
    firedRules.push({
      id: 'R-SEV-MODERATE-01',
      instrument: 'abnormality-severity',
      points: 2,
      band: 'moderate',
      category: 'severity',
      description: 'Moderate obstetric finding (oligohydramnios or shortened cervical length).'
    });
    return {
      abnormalitySeverity: 'moderate',
      reportingCategory: String(r.reportingCategory || 'Moderate abnormality'),
      firedRules
    };
  }
  if (hasMinorFinding(r)) {
    firedRules.push({
      id: 'R-SEV-MINOR-01',
      instrument: 'abnormality-severity',
      points: 1,
      band: 'minor',
      category: 'severity',
      description: 'Non-cephalic (breech) presentation requiring review near term.'
    });
    return {
      abnormalitySeverity: 'minor',
      reportingCategory: String(r.reportingCategory || 'Minor finding'),
      firedRules
    };
  }
  return {
    abnormalitySeverity: 'none',
    reportingCategory: String(
      r.reportingCategory || (classification === 'inconclusive' ? 'Inconclusive' : 'Normal')
    ),
    firedRules
  };
}

export function gradeCompleteness(r: Partial<AssessmentData>) {
  const missing = missingRequired(r);
  const pct = Math.round(((5 - missing.length) / 5) * 100);
  const firedRules: FiredRule[] = [
    {
      id: pct === 100 ? 'R-COMP-FULL-01' : 'R-COMP-PARTIAL-01',
      instrument: 'report-completeness',
      points: pct,
      band: '',
      category: 'completeness',
      description:
        pct === 100
          ? 'All mandatory report sections are complete.'
          : `Report is ${pct}% complete; missing: ${missing.join(', ')}.`
    }
  ];
  return { reportCompletenessPercent: pct, missingItems: missing, firedRules };
}

export function gradeFollowUp(
  r: Partial<AssessmentData>,
  classification: string,
  severity: string
) {
  const firedRules: FiredRule[] = [];
  if (!classification) {
    return {
      followUpUrgency: '',
      targetTimeframe: '',
      recommendedAction: '',
      firedRules
    };
  }
  if (classification === 'critical') {
    firedRules.push({
      id: 'R-FU-CRITICAL-01',
      instrument: 'follow-up-urgency',
      points: 3,
      band: 'critical-alert',
      category: 'follow-up',
      description: 'Critical finding auto-escalates follow-up urgency to critical-alert.'
    });
    return {
      followUpUrgency: 'critical-alert',
      targetTimeframe: 'Immediate (within 1 hour)',
      recommendedAction:
        'Communicate critical finding immediately to the responsible clinical team and document closed-loop receipt.',
      firedRules
    };
  }
  // NICE NG126: a pregnancy of unknown location is followed up within 48 hours, not weeks.
  if (r.fetalCount === 0 && severity !== 'major') {
    firedRules.push({
      id: 'R-FU-NOFETUS-01',
      instrument: 'follow-up-urgency',
      points: 2,
      band: 'urgent',
      category: 'follow-up',
      description: 'No fetus recorded: exclude ectopic pregnancy or pregnancy loss.'
    });
    return {
      followUpUrgency: 'urgent',
      targetTimeframe: 'Within 48 hours',
      recommendedAction:
        'Arrange early-pregnancy assessment with serum hCG, and give advice on what to do if pain or bleeding starts.',
      firedRules
    };
  }
  if (severity === 'major') {
    firedRules.push({
      id: 'R-FU-URGENT-01',
      instrument: 'follow-up-urgency',
      points: 2,
      band: 'urgent',
      category: 'follow-up',
      description: 'Major abnormality requires urgent specialist review.'
    });
    return {
      followUpUrgency: 'urgent',
      targetTimeframe: 'Within 48 hours to 2 weeks',
      recommendedAction: 'Arrange urgent specialist review and targeted management.',
      firedRules
    };
  }
  if (severity === 'moderate' || classification === 'inconclusive') {
    firedRules.push({
      id: 'R-FU-RECOMMENDED-01',
      instrument: 'follow-up-urgency',
      points: 1,
      band: 'recommended',
      category: 'follow-up',
      description:
        'Moderate abnormality or inconclusive study warrants planned follow-up or repeat examination.'
    });
    return {
      followUpUrgency: 'recommended',
      targetTimeframe: 'Within 4 to 12 weeks',
      recommendedAction:
        'Arrange planned clinical follow-up, surveillance, or repeat diagnostic examination.',
      firedRules
    };
  }
  return {
    followUpUrgency: 'routine',
    targetTimeframe: 'Routine care',
    recommendedAction: 'Manage through routine clinical follow-up or discharge to primary care.',
    firedRules
  };
}
