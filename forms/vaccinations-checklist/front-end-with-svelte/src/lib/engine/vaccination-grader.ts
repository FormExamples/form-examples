import type {
  AssessmentData,
  ComplianceStatus,
  RiskLevel,
  FiredRule,
  GradingResult
} from './types';
import { vaccinationRules } from './vaccination-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: evaluates all vaccination rules against patient data.
 * Returns compliance status, risk level, and all fired rules.
 */
export function calculateVaccinationGrade(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];

  for (const rule of vaccinationRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          grade: rule.grade
        });
      }
    } catch (e) {
      console.warn(`Vaccination rule ${rule.id} evaluation failed:`, e);
    }
  }

  const childhoodComplete = deriveChildhoodComplete(data);
  const occupationalComplete = deriveOccupationalComplete(data);
  const covidComplete = data.covid19Vaccination.covidPrimaryCourse === 'yes';
  const fluCurrent = data.influenzaVaccination.fluVaccineCurrentSeason === 'yes';

  const missing = unansweredItems(data);
  let complianceStatus = deriveComplianceStatus(
    data,
    firedRules,
    childhoodComplete,
    occupationalComplete,
    covidComplete
  );
  // A missing answer alone cannot establish a gap or a clean schedule.
  if (
    missing.length &&
    !firedRules.some((rule) => rule.grade >= 2) &&
    complianceStatus !== 'contraindicated'
  ) {
    complianceStatus = '';
  }
  let overallRisk = deriveOverallRisk(firedRules, complianceStatus, data);
  if (overallRisk === 'low' && (missing.length || complianceStatus !== 'fully-immunised'))
    overallRisk = '';

  const additionalFlags = detectAdditionalFlags(data);

  if (missing.length) {
    additionalFlags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      priority: 'low',
      message: `Unanswered: ${missing.join(', ')}. Any result shown is provisional.`
    });
  }

  return {
    complianceStatus,
    overallRisk,
    childhoodComplete,
    occupationalComplete,
    covidComplete,
    fluCurrent,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}

/** Missing inputs that could change compliance or risk. */
function unansweredItems(data: AssessmentData): string[] {
  const missing: string[] = [];
  const need = (value: string, label: string) => {
    if (!value) missing.push(label);
  };
  const c = data.childhoodImmunisations;
  need(c.mmrDose1, 'MMR dose 1');
  need(c.mmrDose2, 'MMR dose 2');
  need(c.dtpPrimaryCourse, 'DTP primary course');
  need(c.dtpBooster, 'DTP booster');
  need(c.polioPrimaryCourse, 'Polio primary course');
  need(c.polioBooster, 'Polio booster');
  const role = data.demographics.occupationCategory;
  need(role, 'occupation category');
  const o = data.occupationalVaccines;
  if (role === 'healthcare') {
    need(o.hepatitisBCourse, 'hepatitis B course');
    if (o.hepatitisBCourse === 'yes') need(o.hepatitisBAntiBodyLevel, 'hepatitis B antibody level');
    if (o.varicellaVaccine !== 'yes' && o.varicellaHistory !== 'yes') {
      need(o.varicellaVaccine, 'varicella vaccine');
      need(o.varicellaHistory, 'varicella history');
    }
  }
  if (role === 'healthcare' || role === 'social-care') {
    need(o.bcgVaccine, 'BCG');
    need(data.scheduleCompliance.occupationalHealthClearance, 'occupational health clearance');
  }
  const covid = data.covid19Vaccination;
  need(covid.covidPrimaryCourse, 'COVID-19 primary course');
  if (covid.covidPrimaryCourse === 'yes') need(covid.covidBooster1, 'COVID-19 booster');
  need(data.influenzaVaccination.fluVaccineCurrentSeason, 'current-season flu vaccine');
  need(data.scheduleCompliance.activeExposureIncident, 'active exposure incident');
  need(data.contraindicationsAllergies.liveVaccineContraindicated, 'live vaccine contraindication');
  const history = data.vaccinationHistory;
  need(history.immunocompromised, 'immune status');
  need(history.previousAdverseReaction, 'previous adverse reaction');
  if (history.previousAdverseReaction === 'yes')
    need(history.adverseReactionSeverity, 'reaction severity');
  need(history.pregnantOrPlanning, 'pregnancy status');
  need(data.travelVaccines.travelPlanned, 'planned travel');
  if (data.travelVaccines.travelPlanned === 'yes')
    need(data.travelVaccines.yellowFeverVaccine, 'yellow fever vaccine');
  return missing;
}

/** Determine whether childhood immunisation schedule is complete. */
function deriveChildhoodComplete(data: AssessmentData): boolean {
  const c = data.childhoodImmunisations;
  return (
    c.mmrDose1 === 'yes' &&
    c.mmrDose2 === 'yes' &&
    c.dtpPrimaryCourse === 'yes' &&
    c.dtpBooster === 'yes' &&
    c.polioPrimaryCourse === 'yes' &&
    c.polioBooster === 'yes'
  );
}

/** Determine whether occupational vaccine requirements are met. */
function deriveOccupationalComplete(data: AssessmentData): boolean {
  const isHealthcare = data.demographics.occupationCategory === 'healthcare';
  if (!isHealthcare) return data.demographics.occupationCategory !== '';

  const o = data.occupationalVaccines;
  return (
    o.hepatitisBCourse === 'yes' &&
    o.hepatitisBAntiBodyLevel !== '' &&
    o.hepatitisBAntiBodyLevel !== 'inadequate' &&
    (o.varicellaVaccine === 'yes' || o.varicellaHistory === 'yes')
  );
}

/** Derive overall compliance status from assessment data and fired rules. */
function deriveComplianceStatus(
  data: AssessmentData,
  firedRules: FiredRule[],
  childhoodComplete: boolean,
  occupationalComplete: boolean,
  covidComplete: boolean
): ComplianceStatus {
  // If live vaccines are contraindicated or immunocompromised with documented exemptions
  if (
    data.contraindicationsAllergies.liveVaccineContraindicated === 'yes' ||
    (data.vaccinationHistory.immunocompromised === 'yes' &&
      data.vaccinationHistory.adverseReactionSeverity === 'anaphylaxis')
  ) {
    return 'contraindicated';
  }

  // If critical rules fired, patient is non-compliant
  const hasCriticalRule = firedRules.some((r) => r.grade >= 4);
  if (hasCriticalRule) return 'non-compliant';

  // If significant rules fired or key schedules incomplete
  const hasSignificantRule = firedRules.some((r) => r.grade >= 3);
  if (hasSignificantRule || !childhoodComplete || !occupationalComplete)
    return 'partially-immunised';

  // If moderate rules fired
  if (firedRules.some((r) => r.grade >= 2)) return 'partially-immunised';

  // All clear
  if (childhoodComplete && occupationalComplete && covidComplete) return 'fully-immunised';

  return 'partially-immunised';
}

/** Derive overall risk level from fired rules, compliance, and context. */
function deriveOverallRisk(
  firedRules: FiredRule[],
  complianceStatus: ComplianceStatus,
  data: AssessmentData
): RiskLevel {
  const maxGrade = firedRules.length > 0 ? Math.max(...firedRules.map((r) => r.grade)) : 0;

  // Critical: active exposure without immunity, or grade 4 rules
  if (maxGrade >= 4 || data.scheduleCompliance.activeExposureIncident === 'yes') return 'critical';

  // High: non-compliant in high-risk role, or grade 3 rules
  if (
    maxGrade >= 3 ||
    (complianceStatus === 'non-compliant' && data.demographics.occupationCategory === 'healthcare')
  ) {
    return 'high';
  }

  // Moderate: partially immunised, or grade 2 rules
  if (maxGrade >= 2 || complianceStatus === 'partially-immunised') return 'moderate';

  // Low: fully immunised
  return 'low';
}
