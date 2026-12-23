<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    riskBandLabel,
    riskBandColor,
    priorityLabel,
    priorityColor,
    pointColor,
    prophylaxisText,
    scoreText,
    careSettingLabel,
    clinicianRoleLabel,
    sexLabel
  } from '#lib/engine/utils.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(
        `/padua-venous-thromboembolism-risk-assessment/padua-venous-thromboembolism-risk-assessments/${id}`
      );
    }
  });

  let pdfError = $state('');

  async function downloadPDF() {
    pdfError = '';
    try {
      const res = await renderPdf({ data: assessment.data, result: assessment.result });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `padua-assessment-${data.identification.patientIdentifier || id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }

  const yn = (v: string) => (v === 'yes' ? 'Yes' : v === 'no' ? 'No' : 'Not recorded');

  // Report factor rows: [factor key, label, value].
  const factorRows = $derived([
    ['activeCancer', 'Active cancer (3)', yn(data.history.activeCancer)],
    ['previousVte', 'Previous VTE (3)', yn(data.history.previousVte)],
    ['reducedMobility', 'Reduced mobility ≥ 3 days (3)', yn(data.mobility.reducedMobility)],
    ['knownThrombophilia', 'Known thrombophilia (3)', yn(data.history.knownThrombophilia)],
    [
      'recentTraumaOrSurgery',
      'Recent trauma or surgery ≤ 1 month (2)',
      yn(data.mobility.recentTraumaOrSurgery)
    ],
    [
      'elderlyAge',
      'Age ≥ 70 (1)',
      data.identification.ageYears === null
        ? 'Not recorded'
        : `${data.identification.ageYears} years`
    ],
    [
      'heartOrRespiratoryFailure',
      'Heart/respiratory failure (1)',
      yn(data.cardiorespiratory.heartOrRespiratoryFailure)
    ],
    [
      'acuteMiOrIschaemicStroke',
      'Acute MI or ischaemic stroke (1)',
      yn(data.cardiorespiratory.acuteMiOrIschaemicStroke)
    ],
    [
      'acuteInfectionOrRheumatological',
      'Acute infection/rheumatological (1)',
      yn(data.cardiorespiratory.acuteInfectionOrRheumatological)
    ],
    [
      'obesity',
      'Obesity BMI ≥ 30 (1)',
      data.metabolic.bodyMassIndex === null ? 'Not recorded' : `BMI ${data.metabolic.bodyMassIndex}`
    ],
    [
      'ongoingHormonalTreatment',
      'Ongoing hormonal treatment (1)',
      yn(data.metabolic.ongoingHormonalTreatment)
    ]
  ] as Array<[string, string, string]>);
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">Padua VTE assessment report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() =>
            goto(
              `/padua-venous-thromboembolism-risk-assessment/padua-venous-thromboembolism-risk-assessments/${id}`
            )}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Score banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {riskBandColor(result.riskBand)}">
      <div class="text-3xl font-bold">Padua score: {scoreText(result)}</div>
      <div class="mt-2 text-sm font-semibold">{riskBandLabel(result.riskBand)}</div>
      <div class="mt-1 text-sm">{prophylaxisText(result)}</div>
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Recommended action -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-2 text-lg font-bold text-base-content">Recommended action</h2>
      {#if result.prophylaxisRecommendation === ''}
        <p class="text-sm text-base-content/80">{prophylaxisText(result)}.</p>
      {:else if result.riskBand === 'high' && result.prophylaxisRecommendation === 'pharmacological'}
        <p class="text-sm text-base-content/80">
          This is a <strong>high-risk Padua score</strong>. Consider
          <strong>pharmacological thromboprophylaxis</strong> (e.g. low-molecular-weight heparin, unfractionated
          heparin, or fondaparinux) after confirming there is no bleeding contraindication, alongside
          early mobilisation.
        </p>
      {:else if result.riskBand === 'high' && result.prophylaxisRecommendation === 'mechanical'}
        <p class="text-sm text-base-content/80">
          This is a <strong>high-risk Padua score</strong>, but a
          <strong>bleeding contraindication</strong> is recorded. Use
          <strong>mechanical prophylaxis</strong> (e.g. intermittent pneumatic compression) and seek senior
          review before starting any anticoagulant.
        </p>
      {:else}
        <p class="text-sm text-base-content/80">
          This is a <strong>low-risk Padua score</strong>. Routine pharmacological
          thromboprophylaxis is not indicated on risk grounds. Encourage early mobilisation,
          consider mechanical prophylaxis, and re-score if the clinical condition changes.
        </p>
      {/if}
    </div>

    <!-- Risk factors -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Risk factors</h2>
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-base-300 text-left text-base-content/70">
            <th class="pb-2 pr-4">Risk factor (points)</th>
            <th class="pb-2 pr-4">Value</th>
            <th class="pb-2">Points</th>
          </tr>
        </thead>
        <tbody>
          {#each factorRows as [key, label, value] (key)}
            <tr class="border-b border-base-200">
              <td class="py-2 pr-4">{label}</td>
              <td class="py-2 pr-4">{value}</td>
              <td class="py-2">
                <span
                  class="rounded-full border px-2 py-0.5 text-xs font-bold {pointColor(
                    result.factorPoints[key] ?? 0
                  )}"
                >
                  {result.factorPoints[key] ?? 0}
                </span>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Flagged issues -->
    {#if result.flaggedIssues.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">
          Flagged issues ({result.flaggedIssues.length})
        </h2>
        <div class="space-y-2">
          {#each result.flaggedIssues as flag (flag.id)}
            <div
              class="flex items-start gap-3 rounded-lg border p-3 {priorityColor(flag.priority)}"
            >
              <span
                class="mt-0.5 rounded px-2 py-0.5 text-xs font-bold uppercase {priorityColor(
                  flag.priority
                )}"
              >
                {priorityLabel(flag.priority)}
              </span>
              <div>
                <span class="font-medium">{flag.category}:</span>
                {flag.description} — {flag.suggestedAction}
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Patient / context summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Assessment summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Patient ID:</span>
          {data.identification.patientIdentifier || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Age:</span>
          {data.identification.ageYears === null ? 'N/A' : `${data.identification.ageYears} years`}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Sex:</span>
          {sexLabel(data.identification.sex) || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Care setting:</span>
          {careSettingLabel(data.context.careSetting) || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Clinician:</span>
          {data.context.clinicianName || 'N/A'}
          {#if clinicianRoleLabel(data.context.clinicianRole)}
            ({clinicianRoleLabel(data.context.clinicianRole)})
          {/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Reason for admission:</span>
          {data.context.admissionReason || 'N/A'}
        </div>
      </div>
      {#if data.note.clinicalNote}
        <div class="mt-4 text-sm">
          <span class="font-medium text-base-content/70">Clinical note:</span>
          <p class="mt-1 text-base-content/80">{data.note.clinicalNote}</p>
        </div>
      {/if}
    </div>
  </main>
{/if}
