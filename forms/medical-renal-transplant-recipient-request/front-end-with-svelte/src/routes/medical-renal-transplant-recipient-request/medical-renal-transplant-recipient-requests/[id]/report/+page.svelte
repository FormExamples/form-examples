<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import {
    aboLabel,
    appropriatenessBandColor,
    appropriatenessBandLabel,
    calculateAge,
    dialysisModeLabel,
    identitySafetyBandColor,
    identitySafetyBandLabel,
    organLabel,
    priorityColor,
    recommendationColor,
    titleCase,
    triageTierColor
  } from '#lib/engine/utils.js';
  import { selectedTests } from '#lib/engine/tests.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(
        `/medical-renal-transplant-recipient-request/medical-renal-transplant-recipient-requests/${id}`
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
        a.download = `medical-renal-transplant-recipient-request-${data.recipient.familyName || id}.pdf`;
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
      <h1 class="text-lg font-bold text-base-content">
        Renal transplant recipient request vetting report
      </h1>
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
              `/medical-renal-transplant-recipient-request/medical-renal-transplant-recipient-requests/${id}`
            )}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Recommendation + triage banner -->
    <div
      class="mb-6 rounded-xl border-2 p-6 text-center {recommendationColor(result.recommendation)}"
    >
      <div class="text-3xl font-bold">{result.recommendationLabel}</div>
      <div class="mt-2 text-sm">
        <span
          class="inline-block rounded-full border px-3 py-1 {triageTierColor(result.triageTier)}"
        >
          {titleCase(result.triageTier)}{result.targetTimeframe
            ? ` · ${result.targetTimeframe}`
            : ''}
        </span>
      </div>
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Four-axis grade -->
    <div class="mb-6 grid gap-4 sm:grid-cols-2">
      <div class="rounded-xl border border-base-300 bg-base-100 p-5">
        <div class="text-sm font-medium text-base-content/70">A · Appropriateness</div>
        <div class="mt-2 flex items-center gap-3">
          <span class="text-2xl font-bold text-base-content">
            {result.appropriatenessScore}<span class="text-base font-normal text-base-content/60">
              / 9
            </span>
          </span>
          <span
            class="inline-block rounded-full border px-3 py-1 text-sm {appropriatenessBandColor(
              result.appropriatenessBand
            )}"
          >
            {appropriatenessBandLabel(result.appropriatenessBand)}
          </span>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-100 p-5">
        <div class="text-sm font-medium text-base-content/70">B · Identity / sample safety</div>
        <div class="mt-2">
          <span
            class="inline-block rounded-full border px-3 py-1 text-sm {identitySafetyBandColor(
              result.identitySafetyBand
            )}"
          >
            {identitySafetyBandLabel(result.identitySafetyBand)}
          </span>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-100 p-5">
        <div class="text-sm font-medium text-base-content/70">C · Completeness</div>
        <div class="mt-2 text-2xl font-bold text-base-content">{result.completenessPercent}%</div>
        <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-base-300">
          <div class="h-full bg-primary" style="width: {result.completenessPercent}%"></div>
        </div>
      </div>
      <div class="rounded-xl border border-base-300 bg-base-100 p-5">
        <div class="text-sm font-medium text-base-content/70">D · Triage priority</div>
        <div class="mt-2">
          <span
            class="inline-block rounded-full border px-3 py-1 text-sm {triageTierColor(
              result.triageTier
            )}"
          >
            {titleCase(result.triageTier)}
          </span>
        </div>
      </div>
    </div>

    <!-- Safety flags -->
    {#if result.flags.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">Safety flags</h2>
        <div class="space-y-2">
          {#each result.flags as flag (flag.flagId)}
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
              <div>
                <span class="font-medium">{flag.category}:</span>
                {flag.description}
                <div class="mt-1 text-sm opacity-90">{flag.suggestedAction}</div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    {/if}

    <!-- Fired rules -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Fired rules</h2>
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-base-300 text-left text-base-content/70">
              <th class="pb-2 pr-4">Rule</th>
              <th class="pb-2 pr-4">Axis</th>
              <th class="pb-2 pr-4">Category</th>
              <th class="pb-2">Finding</th>
            </tr>
          </thead>
          <tbody>
            {#each result.firedRules as rule (rule.ruleId)}
              <tr class="border-b border-base-200">
                <td class="py-2 pr-4 font-mono text-xs text-base-content/60">{rule.ruleId}</td>
                <td class="py-2 pr-4">{rule.axis}</td>
                <td class="py-2 pr-4">{rule.category}</td>
                <td class="py-2">{rule.description}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}

    <!-- Sample tubes needed -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-2 text-lg font-bold text-base-content">Sample tubes needed</h2>
      <p class="text-sm text-base-content">{result.requiredSamplesSummary || '—'}</p>
      <p class="mt-1 text-xs text-base-content/60">
        The largest requirement per tube type across the tests selected. Volumes are local policy.
      </p>
    </div>

    <!-- Request summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Request summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Recipient:</span>
          {data.recipient.givenNames}
          {data.recipient.familyName}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Date of birth:</span>
          {data.recipient.birthDate}
          {#if calculateAge(data.recipient.birthDate)}(Age {calculateAge(
              data.recipient.birthDate
            )}){/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Organ required:</span>
          {organLabel(data.history.organRequired) || '—'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">ABO group:</span>
          {aboLabel(data.clinical.recipientAboGroup) || '—'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Mode of dialysis:</span>
          {dialysisModeLabel(data.clinical.dialysisMode) || '—'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Tests:</span>
          {selectedTests(data)
            .map((x) => x.label)
            .join(', ') || '—'}
        </div>
      </div>
    </div>
  </main>
{/if}
