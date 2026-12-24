<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { application } from '#lib/stores/application.svelte.js';
  import { conditionLabel, nextAction, outcomeLabel } from '#lib/engine/utils.js';
  import Badge from '#lib/components/ui/Badge.svelte';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const plural = 'united-kingdom-nhs-england-medical-exemption-certificates';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(application.data);
  const result = $derived(application.result);

  $effect(() => {
    if (!application.result) {
      goto(`/united-kingdom-nhs-england-medical-exemption-certificate/${plural}/${id}`);
    }
  });

  const outcomeBanner: Record<string, string> = {
    eligible: 'bg-success text-success-content border-success',
    ineligible: 'bg-error text-error-content border-error',
    'requires-clarification': 'bg-warning text-warning-content border-warning',
    '': 'bg-warning text-warning-content border-warning'
  };

  let pdfError = $state('');

  async function downloadPDF() {
    pdfError = '';
    try {
      const res = await renderPdf({ data: application.data, result: application.result });
      if (res.ok) {
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `fp92a-${data.patientFamilyName || id}.pdf`;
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
      <h1 class="text-lg font-bold text-base-content">FP92A eligibility report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() =>
            goto(`/united-kingdom-nhs-england-medical-exemption-certificate/${plural}/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Outcome banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {outcomeBanner[result.outcome]}">
      <div class="text-3xl font-bold">{outcomeLabel(result.outcome)}</div>
      <div class="mt-2 text-sm">{nextAction(result.outcome, result.redirectTo)}</div>
      <div class="mt-2 flex justify-center gap-6 text-sm opacity-90">
        {#if result.validFrom}<span>Valid from {result.validFrom}</span>{/if}
        {#if result.validUntil}<span>Valid until {result.validUntil}</span>{/if}
      </div>
    </div>

    <!-- Eligible conditions -->
    {#if result.eligibleConditions.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">
          Eligible conditions ({result.eligibleConditions.length})
        </h2>
        <ul class="list-disc space-y-1 pl-5 text-sm text-base-content/80">
          {#each result.eligibleConditions as code (code)}
            <li>{conditionLabel(code)}</li>
          {/each}
        </ul>
      </div>
    {/if}

    <!-- Additional flags -->
    {#if result.additionalFlags.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">Advisory flags for practitioner</h2>
        <ul class="space-y-2">
          {#each result.additionalFlags as flag (flag.id)}
            <li class="rounded-lg border border-base-300 bg-base-200 p-3 text-sm">
              <div class="mb-1 flex items-center gap-2">
                <Badge priority={flag.priority} />
                <span class="text-xs text-base-content/60">{flag.id} · {flag.category}</span>
              </div>
              <div class="text-base-content/80">{flag.message}</div>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    <!-- Fired rules -->
    {#if result.firedRules.length > 0}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Eligibility justification</h2>
        <ul class="space-y-2">
          {#each result.firedRules as rule (rule.id)}
            <li class="rounded-lg border border-base-300 bg-base-200 p-3 text-sm">
              <div class="mb-1 flex items-center gap-2">
                <Badge priority={rule.priority} />
                <span class="text-xs text-base-content/60">{rule.id} · {rule.category}</span>
              </div>
              <div class="text-base-content/80">{rule.message}</div>
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    <!-- Patient summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Patient summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Name:</span>
          {data.patientGivenName}
          {data.patientFamilyName}
        </div>
        <div>
          <span class="font-medium text-base-content/70">DOB:</span>
          {data.patientBirthDate}{#if result.ageYears !== null}
            (Age {result.ageYears}){/if}
        </div>
        <div>
          <span class="font-medium text-base-content/70">NHS number:</span>
          {data.patientNhsNumber || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Practitioner:</span>
          {data.practitionerName || 'N/A'}
        </div>
      </div>
    </div>
  </main>
{/if}
