import { gradeAudit, gradeDast, scoreDisplay, unansweredQuestions } from './utils.js';

// Detect additional flags that should be highlighted for the clinician,
// independent of AUDIT/DAST scoring. These are safety-critical alerts.
// Mirrors `src/lib/engine/flagged-issues.ts` from the SvelteKit reference.

function detectAdditionalFlags(data) {
  const flags = [];

  // ─── Active withdrawal (HIGH) ──────────────────────────────
  if (data.withdrawalAssessment.currentlyInWithdrawal === 'yes') {
    flags.push({
      id: 'FLAG-WD-001',
      category: 'Withdrawal',
      message: 'Active withdrawal from ' +
        (data.withdrawalAssessment.withdrawalSubstance || 'substance not specified') +
        ' - IMMEDIATE MEDICAL ASSESSMENT REQUIRED',
      priority: 'high'
    });
  }

  // ─── Seizure history (HIGH) ────────────────────────────────
  if (data.withdrawalAssessment.seizureHistory === 'yes') {
    flags.push({
      id: 'FLAG-WD-002',
      category: 'Withdrawal',
      message: 'History of withdrawal seizures - HIGH RISK for complicated withdrawal',
      priority: 'high'
    });
  }

  // ─── Delirium tremens history (HIGH) ───────────────────────
  if (data.withdrawalAssessment.deliriumTremensHistory === 'yes') {
    flags.push({
      id: 'FLAG-WD-003',
      category: 'Withdrawal',
      message: 'History of delirium tremens - INPATIENT DETOX RECOMMENDED',
      priority: 'high'
    });
  }

  // ─── Current suicidal ideation (HIGH) ──────────────────────
  if (data.mentalHealthComorbidities.suicidalIdeationCurrent === 'yes') {
    flags.push({
      id: 'FLAG-SI-001',
      category: 'Suicidality',
      message: 'CURRENT SUICIDAL IDEATION - URGENT SAFETY ASSESSMENT REQUIRED',
      priority: 'high'
    });
  }

  // ─── Previous suicide attempts (HIGH) ──────────────────────
  if (data.mentalHealthComorbidities.previousSuicideAttempts === 'yes') {
    flags.push({
      id: 'FLAG-SI-002',
      category: 'Suicidality',
      message: 'History of suicide attempts - elevated risk',
      priority: 'high'
    });
  }

  // ─── Overdose history (HIGH) ───────────────────────────────
  if (data.physicalHealthImpact.overdoseHistory === 'yes') {
    flags.push({
      id: 'FLAG-OD-001',
      category: 'Overdose',
      message: 'Previous overdose(s): ' +
        (data.physicalHealthImpact.overdoseCount == null ? '?' : data.physicalHealthImpact.overdoseCount) +
        ' episode(s) - naloxone provision recommended',
      priority: 'high'
    });
  }

  // ─── Children safeguarding (HIGH) ──────────────────────────
  if (data.socialLegalImpact.childrenSafeguardingConcerns === 'yes') {
    flags.push({
      id: 'FLAG-SG-001',
      category: 'Safeguarding',
      message: 'CHILDREN SAFEGUARDING CONCERNS - mandatory reporting may apply',
      priority: 'high'
    });
  }

  // ─── Domestic violence (HIGH) ──────────────────────────────
  if (data.socialLegalImpact.domesticViolence === 'yes') {
    flags.push({
      id: 'FLAG-DV-001',
      category: 'Safeguarding',
      message: 'Domestic violence: ' +
        (data.socialLegalImpact.domesticViolenceDetails || 'details not specified') +
        ' - safety planning required',
      priority: 'high'
    });
  }

  // ─── Needle sharing (HIGH) ─────────────────────────────────
  if (data.substanceUseHistory.needleSharing === 'yes') {
    flags.push({
      id: 'FLAG-BBV-001',
      category: 'Blood-Borne Viruses',
      message: 'Needle sharing reported - BBV screening required (HIV, Hep B, Hep C)',
      priority: 'high'
    });
  }

  // ─── AUDIT dependence likely (HIGH) ────────────────────────
  const audit = gradeAudit(data.alcoholUseAudit);
  if (audit.minimumScore >= 20) {
    flags.push({
      id: 'FLAG-AUDIT-001',
      category: 'Alcohol',
      message: `AUDIT score ${scoreDisplay(audit.score, audit.minimumScore, 40).toLowerCase()} - alcohol dependence likely, specialist referral recommended`,
      priority: 'high'
    });
  }

  // ─── DAST severe (HIGH) ────────────────────────────────────
  const dast = gradeDast(data.drugUseDast);
  if (dast.minimumScore >= 9) {
    flags.push({
      id: 'FLAG-DAST-001',
      category: 'Drug',
      message: `DAST score ${scoreDisplay(dast.score, dast.minimumScore, 10).toLowerCase()} - severe drug problem, intensive treatment needed`,
      priority: 'high'
    });
  }

  // ─── IV drug use (MEDIUM) ──────────────────────────────────
  if (data.substanceUseHistory.ivDrugUse === 'yes') {
    flags.push({
      id: 'FLAG-IV-001',
      category: 'Substance History',
      message: 'Intravenous drug use - BBV screening and harm reduction advice',
      priority: 'medium'
    });
  }

  // ─── Psychosis (MEDIUM) ────────────────────────────────────
  if (data.mentalHealthComorbidities.psychosis === 'yes') {
    flags.push({
      id: 'FLAG-MH-001',
      category: 'Mental Health',
      message: 'Psychosis - dual diagnosis assessment recommended',
      priority: 'medium'
    });
  }

  // ─── Liver cirrhosis (MEDIUM) ──────────────────────────────
  if (data.physicalHealthImpact.liverDisease === 'yes' &&
      data.physicalHealthImpact.liverDiseaseType === 'cirrhosis') {
    flags.push({
      id: 'FLAG-LIVER-001',
      category: 'Physical Health',
      message: 'Liver cirrhosis - alcohol abstinence essential, hepatology referral',
      priority: 'medium'
    });
  }

  // ─── Homelessness (MEDIUM) ─────────────────────────────────
  if (data.socialLegalImpact.housingStatus === 'homeless') {
    flags.push({
      id: 'FLAG-HOUSING-001',
      category: 'Social',
      message: 'Homeless - housing support and assertive outreach recommended',
      priority: 'medium'
    });
  }

  // ─── Self-harm history (MEDIUM) ────────────────────────────
  if (data.mentalHealthComorbidities.selfHarmHistory === 'yes') {
    flags.push({
      id: 'FLAG-SH-001',
      category: 'Mental Health',
      message: 'History of self-harm - risk assessment and monitoring',
      priority: 'medium'
    });
  }

  // ─── Unanswered questions (MEDIUM) ─────────────────────────
  const missing = unansweredQuestions(data);
  if (missing.length > 0) {
    flags.push({
      id: 'FLAG-INCOMPLETE-001',
      category: 'Incomplete',
      message: `Unanswered: ${missing.map((m) => m.label).join('; ')} - no low-risk result is given until every question is answered`,
      priority: 'medium'
    });
  }

  // Sort: high > medium > low
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  flags.sort(function (a, b) { return priorityOrder[a.priority] - priorityOrder[b.priority]; });

  return flags;
}

export { detectAdditionalFlags };
