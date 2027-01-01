<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { resultStore } from '#lib/stores/result.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleReports } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1ReviewIdentification from '#lib/components/steps/Step1ReviewIdentification.svelte';
  import Step2WorkerIdentification from '#lib/components/steps/Step2WorkerIdentification.svelte';
  import Step3Effectiveness from '#lib/components/steps/Step3Effectiveness.svelte';
  import Step4WorkerExperience from '#lib/components/steps/Step4WorkerExperience.svelte';
  import Step5ChangesAndNextSteps from '#lib/components/steps/Step5ChangesAndNextSteps.svelte';
  import Step6SignOff from '#lib/components/steps/Step6SignOff.svelte';

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Load the draft for this id whenever the route param changes. Seed a known
  // sample row's identity so opening a dashboard row pre-fills the header.
  $effect(() => {
    const current = id;
    if (resultStore.id === current) return;
    const sample = sampleReports.find((r) => r.id === current);
    resultStore.loadForId(
      current,
      sample
        ? {
            workerName: sample.workerName,
            reviewStatus: sample.reviewStatus,
            reviewDate: sample.reviewDate
          }
        : undefined
    );
  });

  let errors = $state<{ id: string; message: string }[]>([]);

  function validate(): boolean {
    const d = resultStore.data;
    const found: { id: string; message: string }[] = [];
    if (d.managerName.trim() === '') {
      found.push({ id: 'managerName', message: 'Reviewer (manager / HR contact) is required.' });
    }
    if (d.reviewStatus === '') {
      found.push({ id: 'reviewStatus', message: 'Review status is required.' });
    }
    if (d.workerName.trim() === '') {
      found.push({ id: 'workerName', message: 'Worker name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    resultStore.result = calculateGrade(resultStore.data);
    goto(`/neurodiversity-adjustment-review/neurodiversity-adjustment-reviews/${id}/report`);
  }

  function startOver() {
    resultStore.reset();
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New adjustment review' : `Adjustment review ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the six sections; the four-axis grade is computed on submit.
  </p>
  <FormProgress
    label="Review sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={resultStore.data}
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

  <RestoreBanner show={resultStore.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Neurodiversity adjustment review" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1ReviewIdentification />
    </div>
    <div class="contents" data-step="2">
      <Step2WorkerIdentification />
    </div>
    <div class="contents" data-step="3">
      <Step3Effectiveness />
    </div>
    <div class="contents" data-step="4">
      <Step4WorkerExperience />
    </div>
    <div class="contents" data-step="5">
      <Step5ChangesAndNextSteps />
    </div>
    <div class="contents" data-step="6">
      <Step6SignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view review</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
