<script lang="ts">
  import { renderPdf } from '#lib/report/pdf-client.js';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { gradeLabel, gradeText, scoreText } from '#lib/engine/utils.js';
  import { gradeColor } from '#lib/config/grade-color.js';
  import { Button } from '@lilydesignsystem/svelte-headless';

  const id = $derived(page.params.id ?? 'new');
  const data = $derived(assessment.data);
  const result = $derived(assessment.result);

  $effect(() => {
    if (!assessment.result) {
      goto(
        `/medical-language-speaking-assessment-for-english/medical-language-speaking-assessments-for-english/${id}`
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
        a.download = `oet-speaking-assessment-${data.candidate.candidateId || id}.pdf`;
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

  const linguisticRows = $derived(
    (result?.grading.perCriterionScores ?? []).filter((s) => s.domain === 'linguistic')
  );
  const clinicalRows = $derived(
    (result?.grading.perCriterionScores ?? []).filter((s) => s.domain === 'clinical')
  );

  /** A rating out of its maximum, or "Not rated". */
  const rated = (score: number | null, max: number) =>
    score === null ? 'Not rated' : `${score} / ${max}`;
</script>

{#if result}
  <header class="border-b border-base-300 bg-base-100 shadow-sm no-print">
    <div class="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
      <h1 class="text-lg font-bold text-base-content">OET speaking assessment report</h1>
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
              `/medical-language-speaking-assessment-for-english/medical-language-speaking-assessments-for-english/${id}`
            )}
        >
          Edit
        </Button>
      </div>
    </div>
  </header>

  <main class="mx-16 px-4 py-6">
    <!-- Overall grade banner -->
    <div class="mb-6 rounded-xl border-2 p-6 text-center {gradeColor(result.grading.grade)}">
      <div class="text-3xl font-bold">{gradeText(result.grading)}</div>
      <div class="mt-1 text-xl font-semibold">{gradeLabel(result.grading.grade)}</div>
      <div class="mt-2 flex justify-center gap-6 text-sm">
        <span>Score: {scoreText(result.grading.scaledScore, 500)}</span>
        <span>Linguistic: {scoreText(result.grading.linguisticTotal, 24)}</span>
        <span>Clinical: {scoreText(result.grading.clinicalTotal, 15)}</span>
      </div>
      <div class="mt-2 text-sm opacity-75">
        Generated {new Date(result.timestamp).toLocaleString()}
      </div>
    </div>

    <!-- Flagged issues -->
    {#if result.additionalFlags.length > 0}
      <div class="mb-6 rounded-xl border border-error/40 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-error">Flagged issues for the assessment lead</h2>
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

    <!-- Criterion scores -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Criterion scores</h2>
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-base-300 text-left text-base-content/70">
            <th class="pb-2 pr-4">Criterion</th>
            <th class="pb-2 pr-4">Role-play 1</th>
            <th class="pb-2 pr-4">Role-play 2</th>
            <th class="pb-2">Score</th>
          </tr>
        </thead>
        <tbody>
          {#each linguisticRows as row (row.id)}
            <tr class="border-b border-base-200">
              <td class="py-2 pr-4">{row.label}</td>
              <td class="py-2 pr-4">{rated(row.rolePlay1Score, row.maxScore)}</td>
              <td class="py-2 pr-4">{rated(row.rolePlay2Score, row.maxScore)}</td>
              <td class="py-2">{scoreText(row.meanScore, row.maxScore)}</td>
            </tr>
          {/each}
          {#each clinicalRows as row (row.id)}
            <tr class="border-b border-base-200">
              <td class="py-2 pr-4">{row.label}</td>
              <td class="py-2 pr-4" colspan="2">Rated over both role-plays</td>
              <td class="py-2">{rated(row.meanScore, row.maxScore)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Candidate summary -->
    <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
      <h2 class="mb-4 text-lg font-bold text-base-content">Candidate summary</h2>
      <div class="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
        <div>
          <span class="font-medium text-base-content/70">Name:</span>
          {data.candidate.candidateName || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Candidate ID:</span>
          {data.candidate.candidateId || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Test centre:</span>
          {data.candidate.testCentre || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">First language:</span>
          {data.candidate.firstLanguage || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Date of test:</span>
          {data.candidate.testDate || 'N/A'}
        </div>
        <div>
          <span class="font-medium text-base-content/70">Examiner:</span>
          {data.candidate.examinerName || 'N/A'}
        </div>
      </div>
    </div>

    <!-- Examiner notes -->
    {#if data.clinicalIndicators.examinerNotes}
      <div class="mb-6 rounded-xl border border-base-300 bg-base-100 p-6">
        <h2 class="mb-4 text-lg font-bold text-base-content">Examiner notes</h2>
        <p class="text-sm text-base-content/80">{data.clinicalIndicators.examinerNotes}</p>
      </div>
    {/if}
  </main>
{/if}
