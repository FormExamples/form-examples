import type { AssessmentData, AdditionalFlag, UKMECMethodResult } from './types';
import { daysSinceDelivery, openQuestions, smokingStatus } from './ukmec-rules';
import { calculateAge } from './utils';

/**
 * Detects additional flags that should be highlighted for the clinician,
 * independent of UKMEC categorisation. These are safety-critical or clinically
 * significant alerts.
 */
export function detectAdditionalFlags(
  data: AssessmentData,
  ukmecResults: UKMECMethodResult[]
): AdditionalFlag[] {
  const flags: AdditionalFlag[] = [];
  const age = calculateAge(data.demographics.dateOfBirth);

  // ─── Questions UKMEC needs that are not answered ──────
  const missing = openQuestions(data).map((q) => q.label);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete assessment',
      message: `UKMEC categories not final. Not answered (${missing.length}): ${missing.join('; ')}`,
      priority: 'medium'
    });
  }

  // ─── UKMEC 3/4 for preferred method ───────────────────
  if (data.preferencesPriorities.preferredMethod) {
    const preferredResult = ukmecResults.find(
      (r) => r.method === data.preferencesPriorities.preferredMethod
    );
    if (preferredResult && (preferredResult.category ?? 1) >= 3) {
      flags.push({
        id: 'FLAG-PREFERRED-UKMEC',
        category: 'Preferred Method Contraindication',
        message: `Patient's preferred method (${preferredResult.methodLabel}) has UKMEC category ${preferredResult.category} - ${preferredResult.reasons.join('; ')}`,
        priority: 'high'
      });
    }
  }

  // ─── Migraine with aura + combined hormonal ──────────
  if (data.medicalHistory.migraineWithAura === 'yes') {
    flags.push({
      id: 'FLAG-MIGRAINE-AURA',
      category: 'Stroke Risk',
      message:
        'Migraine with aura - all combined hormonal contraception (COC, patch, ring) is UKMEC 4 due to increased stroke risk',
      priority: 'high'
    });
  }

  // ─── Smoker aged >= 35 + combined hormonal ───────────
  if (
    age !== null &&
    age >= 35 &&
    ['current-light', 'current-heavy'].includes(smokingStatus(data))
  ) {
    flags.push({
      id: 'FLAG-SMOKER-35',
      category: 'Cardiovascular Risk',
      message: `Smoker aged ${age} (>= 35) - combined hormonal contraception carries increased cardiovascular risk`,
      priority: 'high'
    });
  }

  // ─── DVT / VTE history ──────────────────────────────
  if (data.medicalHistory.dvtHistory === 'yes') {
    flags.push({
      id: 'FLAG-DVT',
      category: 'Thromboembolism Risk',
      message: 'History of DVT/VTE - all combined hormonal contraception is UKMEC 4',
      priority: 'high'
    });
  }

  // ─── Breastfeeding < 6 weeks postpartum ─────────────
  if (data.reproductiveHistory.breastfeeding === 'yes') {
    const days = daysSinceDelivery(data);
    if (days !== null && days < 42) {
      flags.push({
        id: 'FLAG-BREASTFEEDING',
        category: 'Postpartum',
        message: `Breastfeeding and ${Math.floor(days / 7)} complete weeks postpartum (< 6 weeks) - CHC is UKMEC 4`,
        priority: 'high'
      });
    }
  }

  // ─── Uncontrolled hypertension ──────────────────────
  const systolic = data.cardiovascularRisk.bloodPressureSystolic;
  const diastolic = data.cardiovascularRisk.bloodPressureDiastolic;
  if ((systolic ?? 0) >= 160 || (diastolic ?? 0) >= 100) {
    flags.push({
      id: 'FLAG-HYPERTENSION',
      category: 'Hypertension',
      message: `Severe hypertension (${systolic ?? '?'}/${diastolic ?? '?'} mmHg) - CHC is UKMEC 4`,
      priority: 'high'
    });
  }

  // ─── Breast cancer ─────────────────────────────────
  if (data.medicalHistory.breastCancer === 'yes') {
    flags.push({
      id: 'FLAG-BREAST-CANCER',
      category: 'Oncology',
      message:
        'Breast cancer - all hormonal contraception is UKMEC 4 if current, and UKMEC 3 if in the past. Consider copper IUD or barrier methods.',
      priority: 'high'
    });
  }

  // ─── HIV positive ──────────────────────────────────
  if (data.medicalHistory.hiv === 'yes') {
    flags.push({
      id: 'FLAG-HIV',
      category: 'Infectious Disease',
      message:
        'HIV positive - consider drug interactions with antiretroviral therapy and ensure barrier method counselling for STI prevention',
      priority: 'medium'
    });
  }

  // ─── Epilepsy ──────────────────────────────────────
  if (data.medicalHistory.epilepsy === 'yes') {
    flags.push({
      id: 'FLAG-EPILEPSY',
      category: 'Drug interaction',
      message:
        'Epilepsy is UKMEC 1 for every method, but check for enzyme-inducing antiepileptic drugs, which make CHC, the progestogen-only pill and the implant less effective',
      priority: 'medium'
    });
  }

  // ─── STI history ───────────────────────────────────
  if (data.medicalHistory.stiHistory === 'yes') {
    flags.push({
      id: 'FLAG-STI',
      category: 'Sexual Health',
      message: 'History of STI - ensure barrier method counselling alongside chosen contraception',
      priority: 'medium'
    });
  }

  // ─── High BMI ──────────────────────────────────────
  if (data.cardiovascularRisk.bmi !== null && data.cardiovascularRisk.bmi >= 35) {
    flags.push({
      id: 'FLAG-OBESITY',
      category: 'Obesity',
      message: `BMI ${data.cardiovascularRisk.bmi} (>= 35) - CHC is UKMEC 3, consider progestogen-only or non-hormonal methods`,
      priority: 'medium'
    });
  }

  // ─── Liver disease ─────────────────────────────────
  if (data.medicalHistory.liverDisease === 'yes') {
    flags.push({
      id: 'FLAG-LIVER',
      category: 'Hepatic',
      message:
        'Liver disease - confirm the type. In severe cirrhosis or a liver tumour CHC is UKMEC 4 and progestogen-only methods are UKMEC 3. Consider copper IUD or barrier methods.',
      priority: 'medium'
    });
  }

  // ─── Cervical screening overdue ────────────────────
  if (data.breastCervicalScreening.lastCervicalScreening) {
    const lastScreen = new Date(data.breastCervicalScreening.lastCervicalScreening);
    const today = new Date();
    const yearsSinceScreen =
      (today.getTime() - lastScreen.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    if (yearsSinceScreen > 3) {
      flags.push({
        id: 'FLAG-CERVICAL-OVERDUE',
        category: 'Screening',
        message: `Cervical screening may be overdue (last: ${data.breastCervicalScreening.lastCervicalScreening}) - advise scheduling`,
        priority: 'low'
      });
    }
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
