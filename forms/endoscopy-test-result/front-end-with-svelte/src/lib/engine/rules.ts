import type { AssessmentData, FiredRule } from './types.js';

const ALLOWED_PRIMARY = [
  'ogd',
  'colonoscopy',
  'flexible-sigmoidoscopy',
  'ercp',
  'eus',
  'capsule',
  'other'
];

export function hasCriticalFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(
    r.massOrMalignancy === true || r.complication === 'perforation' || r.activeBleeding === true
  );
}

export function hasMajorFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(
    r.varicesFound === true || r.strictureFound === true || r.complication === 'bleeding'
  );
}

export function hasModerateFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(r.ulcerFound === true || r.barrettsOesophagus === true || r.polypsFound === true);
}

export function hasMinorFinding(r: Partial<AssessmentData>): boolean {
  return Boolean(r.inflammationFound === true);
}

// Why a study with no recorded finding still cannot be called normal.
export function inadequacy(r: AssessmentData | Partial<AssessmentData>) {
  const reasons: string[] = [];
  if (r.preparationQuality === 'poor') reasons.push('poor preparation');
  if (r.extentReached === 'incomplete') reasons.push('intended extent not reached');
  if (r.reportStatus === 'cancelled') reasons.push('report cancelled');
  return reasons;
}

export function missingRequired(r: Partial<AssessmentData>): string[] {
  const missing: string[] = [];
  if (!ALLOWED_PRIMARY.includes(String(r.procedure || ''))) missing.push('procedure');
  if (!String(r.reportStatus || '').trim()) missing.push('reportStatus');
  if (!String(r.preparationQuality || '').trim()) missing.push('preparationQuality');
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
        'Critical endoscopic finding (suspected malignancy, perforation, or active GI bleeding).'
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
  // An unspecified complication is neither normal nor a gradable finding.
  if (missing.length > 0 || r.complication === 'other') {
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
      ? 'Critical endoscopic finding (suspected malignancy, perforation, or active GI bleeding).'
      : 'Major endoscopic abnormality (varices, stricture, or procedural bleeding).';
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
      description: 'Moderate endoscopic finding (ulcer, Barrett oesophagus, or polyps).'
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
      description: 'Minor mucosal inflammation or gastritis/oesophagitis.'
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
