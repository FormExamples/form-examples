<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateFourATGrade } from '#lib/engine/fourat-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Identification from '#lib/components/steps/Step1Identification.svelte';
  import Step2Alertness from '#lib/components/steps/Step2Alertness.svelte';
  import Step3Amt4 from '#lib/components/steps/Step3Amt4.svelte';
  import Step4Attention from '#lib/components/steps/Step4Attention.svelte';
  import Step5AcuteChange from '#lib/components/steps/Step5AcuteChange.svelte';
  import Step6Summary from '#lib/components/steps/Step6Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample assessment (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    } else {
      // Back can reopen a submitted draft. Forward must not reuse its old grade.
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.identification.setting === '') {
      found.push({ id: 'identification-setting', message: 'Setting is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateFourATGrade(assessment.data);
    goto(`/four-a-test-for-delirium/four-a-test-for-deliriums/${id}/report`);
  }

  function startOver() {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New 4AT assessment' : `4AT assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the 4AT total and interpretation band are computed on submit.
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

  <Form novalidate label="4AT assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Identification />
    </div>
    <div class="contents" data-step="2">
      <Step2Alertness />
    </div>
    <div class="contents" data-step="3">
      <Step3Amt4 />
    </div>
    <div class="contents" data-step="4">
      <Step4Attention />
    </div>
    <div class="contents" data-step="5">
      <Step5AcuteChange />
    </div>
    <div class="contents" data-step="6">
      <Step6Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
