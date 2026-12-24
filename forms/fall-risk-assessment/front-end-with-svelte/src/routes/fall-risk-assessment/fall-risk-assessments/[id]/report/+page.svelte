<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    mfsScoreText,
    severityLabel,
    severityColor,
    priorityColor,
    careSettingLabel,
    calculateAge
  } from '#lib/engine/utils.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(`/fall-risk-assessment/fall-risk-assessments/${id}`);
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
        a.download = `fall-risk-assessment-${data.demographics.familyName || id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF. Please try again.';
      }
    } catch {
      pdfError = 'Failed to generate PDF. Please check your connection and try again.';
    }
  }
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">Fall-risk assessment report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() => goto(`/fall-risk-assessment/fall-risk-assessments/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Score / severity banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {severityColor(result.severity)}">
      <div class="text-3xl font-bold">{mfsScoreText(result.mfsScore, result.partialScore)}</div>
      <div class="mt-2 text-lg font-semibold">
        {severityLabel(result.severity, result.provisional)}
      </div>
      <div class="mt-1 text-sm opacity-75">
        Based on {result.answeredCount} of 6 MFS items answered.
      </div>
      {#if result.criticalOverride}
        <div class="mt-2 text-sm font-medium">
          Severity escalated to Critical because of: {result.criticalReasons.join('; ')}.
        </div>
      {/if}
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Flagged issues -->
    {#if result.additionalFlags.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">Flagged issues</h2>
        <div class="space-y-2">
          {#each result.additionalFlags as flag (flag.id)}
            <div
              class="flex items-start gap-3 rounded-lg border p-3 {priorityColor(flag.priority)}"
            >
              <span
                class="mt-0.5 rounded px-2 py-0.5 text-xs font-bold uppercase {priorityColor(
                  flag.priority
                )}"
              >
                {flag.priority}
              </span>
              <div><span class="font-medium">{flag.category}:</span> {flag.message}</div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- MFS breakdown -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Morse Fall Scale breakdown</h2>
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-base-300 text-left text-base-content/70">
              <th class="pb-2 pr-4">Item</th>
              <th class="pb-2 pr-4">Description</th>
              <th class="pb-2 pr-4">Selected response</th>
              <th class="pb-2 text-right">Score</th>
            </tr>
          </thead>
          <tbody>
            {#each result.firedRules as rule (rule.id)}
              <tr class="border-b border-base-200">
                <td class="py-2 pr-4 font-mono text-xs text-base-content/60">{rule.id}</td>
                <td class="py-2 pr-4">{rule.category}</td>
                <td class="py-2 pr-4">{rule.description}</td>
                <td class="py-2 text-right font-semibold">+{rule.score}</td>
              </tr>
            {/each}
          </tbody>
          <tfoot>
            <tr>
              <td class="pt-2 pr-4 font-bold" colspan="3">Total MFS</td>
              <td class="pt-2 text-right font-bold">
                {mfsScoreText(result.mfsScore, result.partialScore)}
              </td>
            </tr>
          </tfoot>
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
          {data.demographics.sex || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Care setting:</span>
          {careSettingLabel(data.demographics.careSetting)}
        </div>
      </div>
    </div>
  </main>
{/if}
