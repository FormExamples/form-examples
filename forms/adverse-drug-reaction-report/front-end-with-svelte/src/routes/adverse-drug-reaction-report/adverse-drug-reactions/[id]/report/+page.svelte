<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { bandColor, bandLabel, priorityColor, priorityLabel } from '#lib/engine/utils.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(`/adverse-drug-reaction-report/adverse-drug-reactions/${id}`);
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
        a.download = `adverse-drug-reaction-report-${id}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        pdfError = 'Failed to generate PDF.';
      }
    } catch {
      pdfError = 'Failed to generate PDF.';
    }
  }
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">ADR / Naranjo report</h1>
      <div class="flex items-center gap-3">
        {#if pdfError}
          <span class="text-sm text-error">{pdfError}</span>
        {/if}
        <Button data-variant="primary" onclick={downloadPDF}>Download PDF</Button>
        <Button data-variant="secondary" onclick={() => window.print()}>Print</Button>
        <Button
          data-variant="secondary"
          onclick={() => goto(`/adverse-drug-reaction-report/adverse-drug-reactions/${id}`)}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <div
      class="mb-6 rounded-xl border-2 p-6 text-center {(result.flaggedIssues ?? []).some(
        (f) => f.priority === 'high'
      )
        ? 'border-error bg-error/10 text-base-content'
        : bandColor(result.riskBand ?? '')}"
    >
      <div class="text-3xl font-bold">
        Score: {result.score === null || result.score === undefined ? 'Incomplete' : result.score}
      </div>
      <div class="mt-2 text-lg font-semibold">
        {bandLabel(result.riskBand ?? '', result.complete)}
      </div>
      <p class="mt-2 text-sm">
        {result.recommendedAction || 'Complete all required scored items.'}
      </p>
    </div>

    <section class="mb-6 rounded-lg border border-base-300 bg-base-100 p-6">
      <h2 class="mb-3 text-lg font-semibold">
        Flagged issues ({(result.flaggedIssues ?? []).length})
      </h2>
      {#if (result.flaggedIssues ?? []).length === 0}
        <p class="text-sm text-base-content/70">No safety flags raised.</p>
      {:else}
        <ul class="space-y-3">
          {#each result.flaggedIssues ?? [] as flag (flag.id)}
            <li class="rounded-md border p-3 {priorityColor(flag.priority)}">
              <div class="font-semibold">[{priorityLabel(flag.priority)}] {flag.description}</div>
              <div class="mt-1 text-sm text-base-content/80">{flag.suggestedAction}</div>
            </li>
          {/each}
        </ul>
      {/if}
    </section>

    <section class="rounded-lg border border-base-300 bg-base-100 p-6">
      <h2 class="mb-3 text-lg font-semibold">Fired rules ({result.firedRules.length})</h2>
      {#if result.firedRules.length === 0}
        <p class="text-sm text-base-content/70">No rules fired.</p>
      {:else}
        <ul class="space-y-2 text-sm">
          {#each result.firedRules as rule (rule.id)}
            <li class="flex justify-between border-b border-base-200 pb-2">
              <span><strong>{rule.id}</strong> — {rule.description}</span>
              <span class="font-mono">{rule.points}</span>
            </li>
          {/each}
        </ul>
      {/if}
    </section>
  </main>
{/if}
