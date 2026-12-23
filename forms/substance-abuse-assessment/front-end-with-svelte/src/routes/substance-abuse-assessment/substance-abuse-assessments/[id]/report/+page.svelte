<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    provisionalLabel,
    scoreDisplay,
    riskLevelLabel,
    riskLevelColor,
    auditRiskLabel,
    dastRiskLabel,
    bmiCategory,
    calculateAge
  } from '#lib/engine/utils.js';
  import Badge from '#lib/components/ui/Badge.svelte';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);
  const auditText = $derived(
    result ? scoreDisplay(result.auditScore, result.auditMinimumScore, 40) : ''
  );
  const auditBand = $derived(
    result
      ? provisionalLabel(auditRiskLabel(result.auditRiskCategory), result.auditProvisional)
      : ''
  );
  const dastText = $derived(
    result ? scoreDisplay(result.dastScore, result.dastMinimumScore, 10) : ''
  );
  const dastBand = $derived(
    result ? provisionalLabel(dastRiskLabel(result.dastRiskCategory), result.dastProvisional) : ''
  );

  $effect(() => {
    if (!assessment.result) {
      goto(`/substance-abuse-assessment/substance-abuse-assessments/${id}`);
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
        a.download = `substance-abuse-assessment-${data.demographics.familyName || id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }

  const priorityColor: Record<string, string> = {
    high: 'bg-error text-error-content border-error',
    medium: 'bg-warning text-warning-content border-warning',
    low: 'bg-base-300 text-base-content border-base-300'
  };
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">Substance abuse assessment report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() => goto(`/substance-abuse-assessment/substance-abuse-assessments/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Overall risk banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {riskLevelColor(result.overallRisk)}">
      <div class="text-3xl font-bold">
        {provisionalLabel(riskLevelLabel(result.overallRisk), result.overallRiskProvisional)}
      </div>
      <div class="mt-2 flex flex-wrap justify-center gap-6 text-sm">
        <span>AUDIT {auditText} — {auditBand}</span>
        <span>DAST-10 {dastText} — {dastBand}</span>
      </div>
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Score summary -->
    <div class="mb-6 grid gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-base-content/60">
          AUDIT (alcohol)
        </h2>
        <p class="mt-2 text-3xl font-bold text-base-content">
          {auditText}
        </p>
        <p class="mt-1 text-sm text-base-content/70">{auditBand}</p>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="text-sm font-semibold uppercase tracking-wide text-base-content/60">
          DAST-10 (drugs)
        </h2>
        <p class="mt-2 text-3xl font-bold text-base-content">
          {dastText}
        </p>
        <p class="mt-1 text-sm text-base-content/70">{dastBand}</p>
      </div>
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
        <h2 class="mb-4 text-lg font-bold text-base-content">Risk assessment justification</h2>
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-base-300 text-left text-base-content/70">
              <th class="pb-2 pr-4">Rule</th>
              <th class="pb-2 pr-4">Category</th>
              <th class="pb-2 pr-4">Finding</th>
              <th class="pb-2">Grade</th>
            </tr>
          </thead>
          <tbody>
            {#each result.firedRules as rule (rule.id)}
              <tr class="border-b border-base-200">
                <td class="py-2 pr-4 font-mono text-xs text-base-content/60">{rule.id}</td>
                <td class="py-2 pr-4">{rule.category}</td>
                <td class="py-2 pr-4">{rule.description}</td>
                <td class="py-2"><Badge grade={rule.grade} /></td>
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
          {data.demographics.givenName}
          {data.demographics.familyName}
        </div>
        <div>
          <span class="font-medium text-base-content/70">DOB:</span>
          {data.demographics.dateOfBirth}
          {#if calculateAge(data.demographics.dateOfBirth)}(Age {calculateAge(
              data.demographics.dateOfBirth
            )}){/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Sex:</span>
          {data.demographics.sex}
        </div>
        <div>
          <span class="font-medium text-base-content/70">BMI:</span>
          {data.demographics.bmi ?? 'N/A'}
          {#if data.demographics.bmi}({bmiCategory(data.demographics.bmi)}){/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Primary substance:</span>
          {data.substanceUseHistory.primarySubstance || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Current status:</span>
          {data.substanceUseHistory.currentUseStatus || 'N/A'}
        </div>
      </div>
    </div>
  </main>
{/if}
