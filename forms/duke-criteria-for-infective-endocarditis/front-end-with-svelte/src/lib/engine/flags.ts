import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    majorCount: number;
    minorCount: number;
    totalCount: number;
    pathologic: string;
    prostheticOrDevice: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'definite-endocarditis') {
    flags.push({
      id: 'F-DUKE-DEF-001',
      category: 'endocarditis-mdt-referral',
      priority: 'high',
      description: 'Meets 2023 Duke-ISCVID criteria for Definite Infective Endocarditis.',
      suggestedAction:
        'Refer immediately to multidisciplinary Endocarditis Team (ID, Cardiology, Cardiothoracic Surgery) and start guideline-directed IV antimicrobials.'
    });
  }
  if (
    ev.prostheticOrDevice === 'yes' &&
    (riskBand === 'definite-endocarditis' || riskBand === 'possible-endocarditis')
  ) {
    flags.push({
      id: 'F-DUKE-PROS-001',
      category: 'prosthetic-device-imaging',
      priority: 'high',
      description:
        'Predisposing prosthetic valve or cardiac implantable electronic device (CIED) with suspected/definite IE.',
      suggestedAction:
        'Arrange transoesophageal echocardiography (TOE) and consider FDG-PET/CT or cardiac CT for paravalvular abscess.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Duke-ISCVID item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all pathologic, major, and minor criteria.'
    });
  }
  return flags;
}
