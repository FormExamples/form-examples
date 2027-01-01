import type { AssessmentData, FiredRule } from './types.js';

export function evaluateDuke(data: Partial<AssessmentData>) {
  const d = data || {};
  const c = d.criteria || ({} as Partial<AssessmentData['criteria']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const path = c.pathologicCriteria || '';
  const majMicro = c.majorMicrobiology || '';
  const majImg = c.majorImagingOrSurgical || '';
  const minPred = c.minorPredisposition || '';
  const minFev = c.minorFever || '';
  const minVasc = c.minorVascular || '';
  const minImm = c.minorImmunologic || '';
  const minMicro = c.minorMicrobiology || '';
  const minImag = c.minorImaging || '';
  const minExam = c.minorPhysicalExam || '';

  if (!path) missingItems.push('Pathologic criteria');
  if (!majMicro) missingItems.push('Major microbiology criterion');
  if (!majImg) missingItems.push('Major imaging / surgical criterion');
  if (!minPred) missingItems.push('Minor predisposition / prosthetic valve');
  if (!minFev) missingItems.push('Minor fever >= 38.0 C');
  if (!minVasc) missingItems.push('Minor vascular phenomena');
  if (!minImm) missingItems.push('Minor immunologic phenomena');
  if (!minMicro) missingItems.push('Minor microbiologic evidence');
  if (!minImag) missingItems.push('Minor imaging (PET/CT)');
  if (!minExam) missingItems.push('Minor physical examination');

  let majorCount = 0;
  let minorCount = 0;
  if (path === 'yes')
    firedRules.push({
      id: 'R-DUKE-PATH',
      instrument: 'duke-iscvid-2023',
      points: 2,
      band: '',
      category: 'pathologic',
      description:
        'Pathologic IE criteria met (microorganisms or active endocarditis on histology).'
    });
  if (majMicro === 'yes') {
    majorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MAJ-MIC',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'major',
      description:
        'Major microbiologic criterion met (typical IE organisms / persistent bacteraemia).'
    });
  }
  if (majImg === 'yes') {
    majorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MAJ-IMG',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'major',
      description:
        'Major imaging/surgical criterion met (echocardiography, cardiac CT, or FDG-PET/CT).'
    });
  }
  if (minPred === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-PRD',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description:
        'Minor predisposition (prosthetic valve, CIED, prior IE, congenital/valvular disease, IVDU).'
    });
  }
  if (minFev === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-FEV',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description: 'Minor fever >= 38.0 C.'
    });
  }
  if (minVasc === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-VAS',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description:
        'Minor vascular phenomena (arterial emboli, septic pulmonary infarcts, mycotic aneurysm, Janeway).'
    });
  }
  if (minImm === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-IMM',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description: 'Minor immunologic phenomena (glomerulonephritis, Osler nodes, Roth spots, RF).'
    });
  }
  if (minMicro === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-MIC',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description: 'Minor microbiologic evidence not meeting major criterion.'
    });
  }
  if (minImag === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-PET',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description: 'Minor imaging criterion (PET/CT uptake within 3 months of implantation).'
    });
  }
  if (minExam === 'yes') {
    minorCount += 1;
    firedRules.push({
      id: 'R-DUKE-MIN-EXM',
      instrument: 'duke-iscvid-2023',
      points: 1,
      band: '',
      category: 'minor',
      description:
        'Minor physical examination criterion (new regurgitant murmur, echocardiography not available).'
    });
  }

  return {
    majorCount,
    minorCount,
    totalCount: majorCount + minorCount,
    pathologic: path,
    prostheticOrDevice: minPred,
    firedRules,
    missingItems
  };
}
