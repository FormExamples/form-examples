<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { inputStatusColor } from '#lib/engine/utils.js';
  import {
    inputStatusLabel,
    nextStepText,
    QRISK3_URL,
    RESULT_TEXT
  } from '#lib/engine/qrisk3-inputs.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(`/heart-health-check/heart-health-checks/${id}`);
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
        a.download = `heart-health-check-${data.patientInformation.fullName || id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }

  const ruleColor: Record<string, string> = {
    high: 'bg-error text-error-content border-error',
    medium: 'bg-warning text-warning-content border-warning',
    low: 'bg-success text-success-content border-success'
  };

  const priorityColor: Record<string, string> = {
    high: 'bg-error text-error-content border-error',
    medium: 'bg-warning text-warning-content border-warning',
    low: 'bg-base-300 text-base-content border-base-300'
  };
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">Heart health check report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() => goto(`/heart-health-check/heart-health-checks/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Result banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {inputStatusColor(result.inputStatus)}">
      <div class="text-3xl font-bold">10-year CVD risk (QRISK3): {RESULT_TEXT}</div>
      <div class="mt-2 text-lg font-semibold">{inputStatusLabel(result.inputStatus)}</div>
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Next step -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-2 text-lg font-bold text-base-content">Next step</h2>
      <p class="text-sm text-base-content/80">{nextStepText(result)}</p>
      <p class="mt-2 text-sm text-base-content/80">
        This form records the QRISK3 inputs. It does not calculate a 10-year risk percentage, a risk
        category, or a heart age, and it gives no statin advice. The calculator is at
        <a class="underline" href={QRISK3_URL}>{QRISK3_URL}</a>.
      </p>
    </div>

    <!-- Flagged issues -->
    {#if result.additionalFlags.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">Flagged issues for clinician</h2>
        <div class="space-y-2">
          {#each result.additionalFlags as flag (flag.id)}
            <div
              class="flex items-start gap-3 rounded-lg border p-3 {priorityColor[flag.priority]}"
            >
              <span
                class="mt-0.5 rounded px-2 py-0.5 text-xs font-bold uppercase {priorityColor[
                  flag.priority
                ]}"
              >
                {flag.priority}
              </span>
              <div><span class="font-medium">{flag.category}:</span> {flag.message}</div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Fired rules -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Findings</h2>
        <p class="mb-4 text-sm text-base-content/70">
          Findings to review. They do not add up to a risk score.
        </p>
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-base-300 text-left text-base-content/70">
              <th class="pb-2 pr-4">Rule</th>
              <th class="pb-2 pr-4">Category</th>
              <th class="pb-2 pr-4">Finding</th>
              <th class="pb-2">Level</th>
            </tr>
          </thead>
          <tbody>
            {#each result.firedRules as rule (rule.id)}
              <tr class="border-b border-base-200">
                <td class="py-2 pr-4 font-mono text-xs text-base-content/60">{rule.id}</td>
                <td class="py-2 pr-4">{rule.category}</td>
                <td class="py-2 pr-4">{rule.description}</td>
                <td class="py-2">
                  <span
                    class="inline-block rounded-full border px-3 py-0.5 text-xs font-bold capitalize {ruleColor[
                      rule.riskLevel
                    ] ?? priorityColor.low}"
                  >
                    {rule.riskLevel}
                  </span>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}

    <!-- Patient summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Patient summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Name:</span>
          {data.patientInformation.fullName || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">DOB:</span>
          {data.patientInformation.dateOfBirth || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Sex:</span>
          {data.demographicsEthnicity.sex || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Age:</span>
          {data.demographicsEthnicity.age ?? 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">NHS number:</span>
          {data.patientInformation.nhsNumber || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">GP:</span>
          {data.patientInformation.gpName || 'N/A'}
        </div>
      </div>
    </div>

    <!-- Key risk factors -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Key risk factors</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        {#if data.bloodPressure.systolicBP != null}
          <div>
            <span class="font-medium text-base-content/70">Blood pressure:</span>
            {data.bloodPressure.systolicBP}/{data.bloodPressure.diastolicBP ?? '?'} mmHg
          </div>
        {/if}
        {#if data.cholesterol.totalCholesterol != null}
          <div>
            <span class="font-medium text-base-content/70">Total cholesterol:</span>
            {data.cholesterol.totalCholesterol} mmol/L
          </div>
        {/if}
        <div>
          <span class="font-medium text-base-content/70">Smoking:</span>
          {data.smokingAlcohol.smokingStatus || 'Not stated'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Diabetes:</span>
          {data.medicalConditions.hasDiabetes || 'Not stated'}
        </div>
        {#if data.bodyMeasurements.bmi != null}
          <div>
            <span class="font-medium text-base-content/70">BMI:</span>
            {data.bodyMeasurements.bmi}
          </div>
        {/if}
        <div>
          <span class="font-medium text-base-content/70">Family CVD &lt;60:</span>
          {data.familyHistory.familyCVDUnder60 || 'Not stated'}
        </div>
      </div>
    </div>

    <!-- Clinician -->
    {#if data.reviewCalculate.clinicianName}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Clinician</h2>
        <div class="text-sm text-base-content/80">
          <p>
            <span class="font-medium text-base-content/70">Name:</span>
            {data.reviewCalculate.clinicianName}
          </p>
          {#if data.reviewCalculate.reviewDate}
            <p class="mt-1">
              <span class="font-medium text-base-content/70">Review date:</span>
              {data.reviewCalculate.reviewDate}
            </p>
          {/if}
          {#if data.reviewCalculate.clinicalNotes}
            <p class="mt-1 whitespace-pre-wrap">{data.reviewCalculate.clinicalNotes}</p>
          {/if}
        </div>
      </div>
    {/if}
  </main>
{/if}
