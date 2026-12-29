import type { EyePrescription, ClassificationResult, FiredRule } from './types.js';
import {
  classifySphere,
  classifyCylinder,
  classifyPresbyopia,
  anisometropiaDiopters,
  prismPresent
} from './refractive-rules.js';
import { computeComplexity } from './complexity-grader.js';
import { flaggedIssues } from './flagged-issues.js';

function makeFiredRules(p: EyePrescription, r: ClassificationResult): FiredRule[] {
  const out: FiredRule[] = [];
  if (r.rightEyeSphereClass) {
    out.push({
      ruleId: `R-SPH-${r.rightEyeSphereClass.toUpperCase()}`,
      instrument: 'sphere',
      eye: 'right',
      class: r.rightEyeSphereClass,
      category: 'refraction',
      description: `Right sphere ${p.rightEye.sphereDiopters} D → ${r.rightEyeSphereClass}`
    });
  }
  if (r.leftEyeSphereClass) {
    out.push({
      ruleId: `R-SPH-${r.leftEyeSphereClass.toUpperCase()}`,
      instrument: 'sphere',
      eye: 'left',
      class: r.leftEyeSphereClass,
      category: 'refraction',
      description: `Left sphere ${p.leftEye.sphereDiopters} D → ${r.leftEyeSphereClass}`
    });
  }
  if (r.rightEyeCylinderClass && r.rightEyeCylinderClass !== 'none') {
    out.push({
      ruleId: `R-CYL-${r.rightEyeCylinderClass.toUpperCase()}`,
      instrument: 'cylinder',
      eye: 'right',
      class: r.rightEyeCylinderClass,
      category: 'refraction',
      description: `Right cylinder ${p.rightEye.cylinderDiopters} D → ${r.rightEyeCylinderClass}`
    });
  }
  if (r.leftEyeCylinderClass && r.leftEyeCylinderClass !== 'none') {
    out.push({
      ruleId: `R-CYL-${r.leftEyeCylinderClass.toUpperCase()}`,
      instrument: 'cylinder',
      eye: 'left',
      class: r.leftEyeCylinderClass,
      category: 'refraction',
      description: `Left cylinder ${p.leftEye.cylinderDiopters} D → ${r.leftEyeCylinderClass}`
    });
  }
  if (r.presbyopiaClass && r.presbyopiaClass !== 'none') {
    out.push({
      ruleId: `R-ADD-${r.presbyopiaClass.toUpperCase()}`,
      instrument: 'addition',
      eye: 'both',
      class: r.presbyopiaClass,
      category: 'accommodation',
      description: `Addition → ${r.presbyopiaClass}`
    });
  }
  if (r.anisometropia !== null && r.anisometropia > 0.5) {
    out.push({
      ruleId: 'R-ANISO-01',
      instrument: 'anisometropia',
      eye: 'both',
      class: '',
      category: 'alignment',
      description: `Anisometropia ${r.anisometropia.toFixed(2)} D`
    });
  }
  if (r.prismPresent) {
    out.push({
      ruleId: 'R-PRISM-01',
      instrument: 'prism',
      eye: 'both',
      class: '',
      category: 'alignment',
      description: 'Prism prescribed'
    });
  }
  return out;
}

/** Required refraction and validity items still missing, in words. */
export function missingRefraction(p: EyePrescription): string[] {
  const missing: string[] = [];
  if (p.rightEye.sphereDiopters === null) missing.push('right sphere');
  if (p.leftEye.sphereDiopters === null) missing.push('left sphere');
  if (
    p.rightEye.cylinderDiopters !== null &&
    p.rightEye.cylinderDiopters !== 0 &&
    p.rightEye.axisDegrees === null
  ) {
    missing.push('right axis');
  }
  if (
    p.leftEye.cylinderDiopters !== null &&
    p.leftEye.cylinderDiopters !== 0 &&
    p.leftEye.axisDegrees === null
  ) {
    missing.push('left axis');
  }
  if (!p.patient.birthDate) missing.push('patient date of birth');
  if (!p.examination.issueDate) missing.push('issue date');
  if (!p.examination.expiryDate) missing.push('expiry date');
  return missing;
}

export function classify(p: EyePrescription): ClassificationResult {
  const missing = missingRefraction(p);
  const spheresMissing = p.rightEye.sphereDiopters === null || p.leftEye.sphereDiopters === null;
  const presbyopia = classifyPresbyopia(p.rightEye.additionDiopters, p.leftEye.additionDiopters);
  const partial = {
    rightEyeSphereClass: classifySphere(p.rightEye.sphereDiopters),
    leftEyeSphereClass: classifySphere(p.leftEye.sphereDiopters),
    rightEyeCylinderClass: classifyCylinder(p.rightEye.cylinderDiopters),
    leftEyeCylinderClass: classifyCylinder(p.leftEye.cylinderDiopters),
    // A blank addition means none only once the refraction has been recorded.
    presbyopiaClass: presbyopia === 'none' && spheresMissing ? ('' as const) : presbyopia,
    anisometropia: anisometropiaDiopters(p),
    prismPresent: prismPresent(p)
  };
  const rawComplexity = computeComplexity(partial);
  const complexity =
    rawComplexity === 'simple' && missing.length > 0 ? ('' as const) : rawComplexity;
  const result: ClassificationResult = {
    ...partial,
    complexity,
    provisional: missing.length > 0 && complexity === 'moderate',
    firedRules: [],
    additionalFlags: []
  };
  result.firedRules = makeFiredRules(p, result);
  result.additionalFlags = flaggedIssues(p, partial, missing);
  return result;
}
