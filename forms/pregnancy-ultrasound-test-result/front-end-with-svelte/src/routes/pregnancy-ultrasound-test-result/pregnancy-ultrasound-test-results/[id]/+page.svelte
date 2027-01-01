<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Report from '#lib/components/steps/Step1Report.svelte';
  import Step2Scan from '#lib/components/steps/Step2Scan.svelte';
  import Step3Findings from '#lib/components/steps/Step3Findings.svelte';
  import Step4Impression from '#lib/components/steps/Step4Impression.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  $effect(() => {
    const seed = undefined;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    } else {
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (String(d.reportStatus ?? '').trim() === '') {
      found.push({ id: 'report-reportStatus', message: 'Report status is required.' });
    }
    if (String(d.scanType ?? '').trim() === '') {
      found.push({ id: 'scan-scanType', message: 'Obstetric scan type is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateGrade(assessment.data);
    goto(`/pregnancy-ultrasound-test-result/pregnancy-ultrasound-test-results/${id}/report`);
  }

  function startOver() {
    const seed = undefined;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew
      ? 'New Obstetric Ultrasound Result assessment'
      : `Obstetric Ultrasound Result assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Structured obstetric ultrasound report with four-axis grading (classification, severity,
    completeness, follow-up urgency).
  </p>
  <FormProgress
    label="Assessment sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={assessment.data}
  />

  {#if errors.length > 0}
    <ErrorSummary title="Please fix the following before submitting" class="mb-6">
      <ul>
        {#each errors as e (e.id)}
          <li><a href={`#${e.id}`}>{e.message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  {/if}

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Pregnancy Ultrasound Test Result" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Report />
    </div>
    <div class="contents" data-step="2">
      <Step2Scan />
    </div>
    <div class="contents" data-step="3">
      <Step3Findings />
    </div>
    <div class="contents" data-step="4">
      <Step4Impression />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
