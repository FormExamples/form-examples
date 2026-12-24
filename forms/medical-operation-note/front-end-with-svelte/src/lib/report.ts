import type { OperationNote, GradingResult } from '#lib/engine/types.js';
import {
  bloodLossBandLabel,
  clavienDindoLabel,
  compositeRiskText,
  countsLabel
} from '#lib/engine/utils.js';

/** Role, name and GMC number of every named member of the team. */
export function teamMembers(data: OperationNote): string[][] {
  return [
    ['Lead surgeon', data.team.leadSurgeonName, data.team.leadSurgeonGmc],
    ['First assistant', data.team.firstAssistant, ''],
    ['Second assistant', data.team.secondAssistant, ''],
    ['Anaesthetist', data.team.anaesthetistName, data.team.anaesthetistGmc],
    ['ODP', data.team.odp, ''],
    ['Scrub nurse', data.team.scrubNurse, ''],
    ['Circulating nurse', data.team.circulatingNurse, ''],
    ['Students', data.team.studentsPresent, '']
  ].filter(([, name]) => name !== '');
}

/**
 * Build a pdfmake document definition for a Medical Operation Note.
 *
 * The actual PDF rendering happens client-side via `pdfmake/build/pdfmake.js`;
 * this function only produces the `docDefinition` JSON. The route at
 * `/report/pdf` serves this same JSON for server-side or batch rendering.
 */
export function buildPdfDoc(data: OperationNote, result: GradingResult) {
  const rows = (title: string, lines: string[]) => [
    {
      text: title,
      style: 'sectionHeader',
      margin: [0, 8, 0, 4] as [number, number, number, number]
    },
    ...lines
      .filter((l) => l && l.trim() !== '')
      .map((l) => ({
        text: l,
        margin: [0, 0, 0, 2] as [number, number, number, number]
      }))
  ];

  const team = teamMembers(data)
    .map(([role, name, gmc]) => `${role}: ${name}${gmc ? ` (GMC ${gmc})` : ''}`)
    .join('\n');

  return {
    content: [
      { text: 'Medical Operation Note', style: 'title' },
      {
        columns: [
          [
            { text: `${data.operation.hospital || '—'}`, bold: true },
            `Theatre: ${data.operation.theatreNumber || '—'} · List: ${data.operation.listType || '—'}`,
            `Knife to skin: ${data.operation.knifeToSkinTime || '—'}`,
            `End of surgery: ${data.operation.endOfSurgeryTime || '—'}`
          ],
          [
            { text: `${data.patient.givenName} ${data.patient.familyName}`, bold: true },
            `NHS ${data.patient.nhsNumber || '—'} · MRN ${data.patient.mrn || '—'}`,
            `DOB ${data.patient.dateOfBirth || '—'} · Sex ${data.patient.sex || '—'}`,
            `Weight ${data.patient.weightKg ?? '—'} kg · Height ${data.patient.heightCm ?? '—'} cm`
          ]
        ],
        columnGap: 20,
        margin: [0, 0, 0, 12] as [number, number, number, number]
      },
      ...rows('Surgical team', team ? team.split('\n') : ['(no team recorded)']),
      ...rows('Diagnoses and procedures', [
        `Pre-op diagnosis: ${data.diagnoses.preOperativeDiagnosis || '—'}`,
        `Post-op diagnosis: ${data.diagnoses.postOperativeDiagnosis || '—'}`,
        `Planned: ${data.diagnoses.plannedProcedure || '—'}`,
        `Performed: ${data.diagnoses.procedurePerformed || '—'}`,
        `OPCS-4: ${data.diagnoses.opcs4Codes || '—'}`,
        `Urgency: ${data.diagnoses.urgency || '—'} · Laterality: ${data.diagnoses.laterality || '—'}`
      ]),
      ...rows('Anaesthesia', [
        `Type: ${data.anaesthesia.type || '—'} · Airway: ${data.anaesthesia.airway || '—'}`,
        `Induction: ${data.anaesthesia.inductionAgent || '—'} · Maintenance: ${data.anaesthesia.maintenanceAgent || '—'}`,
        `Lines / monitoring: ${data.anaesthesia.linesAndMonitoring || '—'}`,
        `Fluids: crystalloid ${data.anaesthesia.crystalloidMl ?? 0} mL · colloid ${data.anaesthesia.colloidMl ?? 0} mL · blood ${data.anaesthesia.bloodMl ?? 0} mL`,
        data.anaesthesia.anaestheticEvent ? `Events: ${data.anaesthesia.anaestheticEvent}` : ''
      ]),
      ...rows('Position, prep and approach', [
        `Position: ${data.approach.patientPosition || '—'} · Prep: ${data.approach.prepSolution || '—'}`,
        `Approach: ${data.approach.surgicalApproach || '—'} · Incision: ${data.approach.incisionType || '—'} (${data.approach.incisionLengthCm ?? '—'} cm)`
      ]),
      ...rows('Operative findings and technique', [
        data.findings.techniqueSteps || '(no technique recorded)',
        data.findings.pathologyFound ? `Pathology: ${data.findings.pathologyFound}` : ''
      ]),
      ...rows('Materials, implants and prostheses', [
        data.materials.suturesUsed ? `Sutures: ${data.materials.suturesUsed}` : '',
        data.materials.meshUsed ? `Mesh: ${data.materials.meshUsed}` : '',
        data.materials.screwsUsed ? `Screws: ${data.materials.screwsUsed}` : '',
        data.materials.platesUsed ? `Plates: ${data.materials.platesUsed}` : '',
        data.materials.prostheticJoint ? `Prosthetic joint: ${data.materials.prostheticJoint}` : '',
        data.materials.vascularGraft ? `Vascular graft: ${data.materials.vascularGraft}` : '',
        `Lot: ${data.materials.implantLot || '—'} · Serial: ${data.materials.implantSerial || '—'} · Batch: ${data.materials.implantBatch || '—'} · Expiry: ${data.materials.implantExpiry || '—'}`,
        `Registry submitted: ${data.materials.registrySubmitted || '—'}`
      ]),
      ...rows('Drains, packs, specimens', [
        data.drains.drainsPlaced === 'yes'
          ? `Drain: ${data.drains.drainSite || 'site not recorded'}`
          : '',
        data.drains.packsLeftInSitu === 'yes'
          ? `Packs in situ: ${data.drains.packCount ?? 'number not recorded'} (remove by ${data.drains.packRemovalByDate || '—'})`
          : '',
        data.drains.specimensSent === 'yes'
          ? `Specimens: ${data.drains.specimenLabel || 'label not recorded'} to ${data.drains.specimenDestination || '—'}`
          : ''
      ]),
      ...rows('Counts, EBL and complications', [
        `Counts: ${countsLabel(result.countsAgreed)}`,
        `Swab: ${data.safety.swabCountFirst ?? '—'} → ${data.safety.swabCountFinal ?? '—'} (${data.safety.swabCountAgreed || '—'})`,
        `Needle: ${data.safety.needleCountFirst ?? '—'} → ${data.safety.needleCountFinal ?? '—'} (${data.safety.needleCountAgreed || '—'})`,
        `Instrument: ${data.safety.instrumentCountFirst ?? '—'} → ${data.safety.instrumentCountFinal ?? '—'} (${data.safety.instrumentCountAgreed || '—'})`,
        `EBL: ${data.safety.estimatedBloodLossMl ?? '—'} mL (${bloodLossBandLabel(result.bloodLossBand)})`,
        `Transfusion: PRBC ${data.safety.transfusionPrbcUnits ?? 0} · FFP ${data.safety.transfusionFfpUnits ?? 0} · Plt ${data.safety.transfusionPlateletsUnits ?? 0} · Cryo ${data.safety.transfusionCryoUnits ?? 0}`,
        `Clavien–Dindo: ${clavienDindoLabel(result.clavienDindoGrade)}`
      ]),
      ...rows('Post-operative plan', [
        `Recovery: ${data.postOp.recoveryDestination || '—'}`,
        `Monitoring: ${data.postOp.monitoringFrequency || '—'}`,
        `Analgesia: ${data.postOp.analgesiaPlan || '—'}`,
        `Antibiotics: ${data.postOp.antibioticsPlan || '—'}`,
        `VTE prophylaxis: ${data.postOp.vteProphylaxisPlan || '—'}`,
        `WHO Sign-Out: ${data.postOp.whoSignOutCompleted || '—'} · Debrief: ${data.postOp.debriefCompleted || '—'}`
      ]),
      ...rows('Composite risk and flags', [
        `Computed composite risk: ${compositeRiskText(result.computedCompositeRisk, result.provisional)}`,
        `Final composite risk: ${compositeRiskText(result.compositeRisk, result.provisional && !result.surgeonOverride)}`,
        result.missingItems.length > 0 ? `Not answered: ${result.missingItems.join(', ')}` : '',
        result.surgeonOverrideReason ? `Override reason: ${result.surgeonOverrideReason}` : '',
        `ASA Physical Status: ${result.asaPhysicalStatus ?? '—'}`,
        ...(result.additionalFlags.length === 0
          ? ['Safety flags: none raised.']
          : result.additionalFlags.map(
              (f) => `[${f.priority.toUpperCase()}] ${f.description} — ${f.suggestedAction}`
            ))
      ]),
      {
        text: `\n\nSigned electronically: ${data.summary.electronicSignature || '____________________________'}    Dictated: ${data.summary.dictationTimestamp || '_______________'}`,
        margin: [0, 30, 0, 0] as [number, number, number, number]
      }
    ],
    styles: {
      title: {
        fontSize: 18,
        bold: true,
        margin: [0, 0, 0, 10] as [number, number, number, number]
      },
      sectionHeader: { fontSize: 13, bold: true, color: '#1d4ed8' }
    },
    defaultStyle: { fontSize: 10 }
  };
}

/**
 * Render a plain-text HTML preview block for the report Panel. Returns
 * sanitised HTML — every field is text-escaped.
 */
export function buildHtmlPreview(data: OperationNote, result: GradingResult): string {
  const esc = (s: string): string =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const line = (label: string, value: string): string =>
    `<p><strong>${esc(label)}:</strong> ${esc(value || '—')}</p>`;
  const flagList =
    result.additionalFlags.length === 0
      ? '<p class="subtle">No safety flags raised.</p>'
      : `<ul>${result.additionalFlags
          .map(
            (f) =>
              `<li><strong>[${esc(f.priority.toUpperCase())}]</strong> ${esc(f.description)} — ${esc(f.suggestedAction)}</li>`
          )
          .join('')}</ul>`;
  return `
    <h3>Operation</h3>
    ${line('Hospital', data.operation.hospital)}
    ${line('Theatre', data.operation.theatreNumber)}
    <h3>Patient</h3>
    ${line('Name', `${data.patient.givenName} ${data.patient.familyName}`.trim())}
    ${line('NHS / MRN', `${data.patient.nhsNumber || '—'} / ${data.patient.mrn || '—'}`)}
    <h3>Composite risk</h3>
    ${line('Computed', compositeRiskText(result.computedCompositeRisk, result.provisional))}
    ${line('Final (after override)', compositeRiskText(result.compositeRisk, result.provisional && !result.surgeonOverride))}
    ${line('Clavien–Dindo', clavienDindoLabel(result.clavienDindoGrade))}
    ${line('Blood-loss band', bloodLossBandLabel(result.bloodLossBand))}
    <h3>Safety flags</h3>
    ${flagList}
  `;
}
