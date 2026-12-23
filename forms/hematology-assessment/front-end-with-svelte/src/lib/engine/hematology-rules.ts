import type { AssessmentData, FiredRule } from './types';
import { deviations, missingCoreResults, worstDeviation, type LabPanel } from './lab-ranges';

/** A declarative hematology concern rule. */
interface HematologyRule {
  id: string;
  category: string;
  description: string;
  concernLevel: string;
  evaluate: (d: AssessmentData) => boolean;
}

/** True when every entered result in the panel is inside its reference range. */
function panelInRange(data: AssessmentData, panel: LabPanel): boolean {
  return worstDeviation(data, panel)?.score === 0;
}

/** All hematology rules, ordered by concern level (high -> medium -> low). */
export function allRules(): HematologyRule[] {
  return [
    // ─── HIGH CONCERN ───────────────────────────────────────
    {
      id: 'HEM-001',
      category: 'Blood Count',
      description: 'Critical hemoglobin level (<7 g/dL) - severe anemia',
      concernLevel: 'high',
      evaluate: (d) =>
        d.bloodCountAnalysis.hemoglobin !== null && d.bloodCountAnalysis.hemoglobin < 7.0
    },
    {
      id: 'HEM-002',
      category: 'Blood Count',
      description: 'Severe thrombocytopenia (platelets <20 x10^9/L) - bleeding risk',
      concernLevel: 'high',
      evaluate: (d) =>
        d.bloodCountAnalysis.plateletCount !== null && d.bloodCountAnalysis.plateletCount < 20.0
    },
    {
      id: 'HEM-003',
      category: 'Blood Count',
      description: 'Severe leukocytosis (WBC >30 x10^9/L) - possible malignancy',
      concernLevel: 'high',
      evaluate: (d) =>
        d.bloodCountAnalysis.whiteBloodCellCount !== null &&
        d.bloodCountAnalysis.whiteBloodCellCount > 30.0
    },
    {
      id: 'HEM-004',
      category: 'Coagulation',
      description: 'Critically elevated INR (>4.0) - major hemorrhage risk',
      concernLevel: 'high',
      evaluate: (d) => d.coagulationStudies.inr !== null && d.coagulationStudies.inr > 4.0
    },
    {
      id: 'HEM-005',
      category: 'Coagulation',
      description: 'Severely low fibrinogen (<100 mg/dL) - DIC risk',
      concernLevel: 'high',
      evaluate: (d) =>
        d.coagulationStudies.fibrinogen !== null && d.coagulationStudies.fibrinogen < 100.0
    },
    {
      id: 'HEM-021',
      category: 'Blood Count',
      description: 'Severe leukopenia (WBC <1.0 x10^9/L) - infection risk',
      concernLevel: 'high',
      evaluate: (d) =>
        d.bloodCountAnalysis.whiteBloodCellCount !== null &&
        d.bloodCountAnalysis.whiteBloodCellCount < 1.0
    },
    // ─── MEDIUM CONCERN ─────────────────────────────────────
    {
      id: 'HEM-006',
      category: 'Blood Count',
      description: 'Moderate anemia (hemoglobin 7-10 g/dL)',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.bloodCountAnalysis.hemoglobin !== null &&
        d.bloodCountAnalysis.hemoglobin >= 7.0 &&
        d.bloodCountAnalysis.hemoglobin < 10.0
    },
    {
      id: 'HEM-007',
      category: 'Blood Count',
      description: 'Moderate thrombocytopenia (platelets 20-50 x10^9/L)',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.bloodCountAnalysis.plateletCount !== null &&
        d.bloodCountAnalysis.plateletCount >= 20.0 &&
        d.bloodCountAnalysis.plateletCount < 50.0
    },
    {
      id: 'HEM-008',
      category: 'Blood Count',
      description: 'Leukopenia (WBC <4.0 x10^9/L) - infection risk',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.bloodCountAnalysis.whiteBloodCellCount !== null &&
        d.bloodCountAnalysis.whiteBloodCellCount < 4.0
    },
    {
      id: 'HEM-009',
      category: 'Blood Count',
      description: 'Microcytosis (MCV <80 fL) - possible iron deficiency',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.bloodCountAnalysis.meanCorpuscularVolume !== null &&
        d.bloodCountAnalysis.meanCorpuscularVolume < 80.0
    },
    {
      id: 'HEM-010',
      category: 'Blood Count',
      description: 'Macrocytosis (MCV >100 fL) - possible B12/folate deficiency',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.bloodCountAnalysis.meanCorpuscularVolume !== null &&
        d.bloodCountAnalysis.meanCorpuscularVolume > 100.0
    },
    {
      id: 'HEM-011',
      category: 'Coagulation',
      description: 'Elevated INR (1.5-4.0) - coagulopathy',
      concernLevel: 'medium',
      evaluate: (d) =>
        d.coagulationStudies.inr !== null &&
        d.coagulationStudies.inr > 1.5 &&
        d.coagulationStudies.inr <= 4.0
    },
    {
      id: 'HEM-012',
      category: 'Coagulation',
      description: 'Elevated D-dimer (>2.0 mg/L) - thrombotic concern',
      concernLevel: 'medium',
      evaluate: (d) => d.coagulationStudies.dDimer !== null && d.coagulationStudies.dDimer > 2.0
    },
    {
      id: 'HEM-013',
      category: 'Iron Studies',
      description: 'Severely depleted ferritin (<10 ng/mL) - iron deficiency',
      concernLevel: 'medium',
      evaluate: (d) => d.ironStudies.serumFerritin !== null && d.ironStudies.serumFerritin < 10.0
    },
    {
      id: 'HEM-014',
      category: 'Iron Studies',
      description: 'Iron overload (ferritin >500 ng/mL) - hemochromatosis risk',
      concernLevel: 'medium',
      evaluate: (d) => d.ironStudies.serumFerritin !== null && d.ironStudies.serumFerritin > 500.0
    },
    {
      id: 'HEM-015',
      category: 'Blood Count',
      description: 'Two or more of hemoglobin, white cells and platelets out of range',
      concernLevel: 'medium',
      evaluate: (d) => {
        const lines = ['Hemoglobin', 'White cell count', 'Platelet count'];
        const abnormal = deviations(d, 'bloodCount').filter(
          (item) => item.score > 0 && lines.includes(item.label)
        );
        return abnormal.length >= 2;
      }
    },
    // ─── LOW CONCERN ────────────────────────────────────────
    {
      id: 'HEM-016',
      category: 'Blood Count',
      description: 'All entered blood count results within the reference range',
      concernLevel: 'low',
      evaluate: (d) => missingCoreResults(d).length === 0 && panelInRange(d, 'bloodCount')
    },
    {
      id: 'HEM-017',
      category: 'Coagulation',
      description: 'All entered coagulation results within the reference range',
      concernLevel: 'low',
      evaluate: (d) => d.coagulationStudies.inr !== null && panelInRange(d, 'coagulation')
    },
    {
      id: 'HEM-018',
      category: 'Iron Studies',
      description: 'All entered iron results within the reference range',
      concernLevel: 'low',
      evaluate: (d) => d.ironStudies.serumFerritin !== null && panelInRange(d, 'iron')
    },
    {
      id: 'HEM-019',
      category: 'Coagulation',
      description: 'Mildly elevated D-dimer (0.5-2.0 mg/L) - monitor',
      concernLevel: 'low',
      evaluate: (d) =>
        d.coagulationStudies.dDimer !== null &&
        d.coagulationStudies.dDimer > 0.5 &&
        d.coagulationStudies.dDimer <= 2.0
    },
    {
      id: 'HEM-020',
      category: 'Blood Count',
      description: 'Elevated RDW (>14.5%) - anisocytosis',
      concernLevel: 'low',
      evaluate: (d) =>
        d.bloodCountAnalysis.redCellDistributionWidth !== null &&
        d.bloodCountAnalysis.redCellDistributionWidth > 14.5
    }
  ];
}

/** Evaluate all rules against data and return fired rules. */
export function evaluateRules(data: AssessmentData): FiredRule[] {
  const fired: FiredRule[] = [];
  for (const rule of allRules()) {
    if (rule.evaluate(data)) {
      fired.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        concernLevel: rule.concernLevel
      });
    }
  }
  return fired;
}
