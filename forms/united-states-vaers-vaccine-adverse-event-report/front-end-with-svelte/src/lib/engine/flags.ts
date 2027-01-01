import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const vaers = d.vaers || ({} as Partial<AssessmentData['vaers']>);
  const flags: FlaggedIssue[] = [];
  if (vaers.lifeThreateningOrDeath === 'yes' || vaers.hospitalizationOrDisability === 'yes') {
    flags.push({
      id: 'F-VAERS-SER-001',
      category: 'statutory-serious-aefi',
      priority: 'high',
      description:
        'Meets the US federal definition of a Serious Adverse Event Following Immunization (AEFI) — report to VAERS without delay.',
      suggestedAction:
        'Submit online at vaers.hhs.gov immediately and document medical treatment/outcome.'
    });
  }
  if (vaers.reportableTableEvent === 'yes') {
    flags.push({
      id: 'F-VAERS-RPT-001',
      category: 'other',
      priority: 'high',
      description:
        'Legally reportable event: listed in the VAERS Table of Reportable Events, or a package-insert contraindication to further doses.',
      suggestedAction: 'Submit a VAERS report at vaers.hhs.gov and record it in the patient record.'
    });
  }
  if (vaers.vaccineLotRecorded === 'no') {
    flags.push({
      id: 'F-VAERS-LOT-001',
      category: 'missing-lot-traceability',
      priority: 'medium',
      description:
        'Vaccine manufacturer/lot number not yet recorded \u2014 required for batch safety signal detection.',
      suggestedAction:
        'Retrieve lot number and manufacturer from Immunization Information System (IIS) / pharmacy log before submitting.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
