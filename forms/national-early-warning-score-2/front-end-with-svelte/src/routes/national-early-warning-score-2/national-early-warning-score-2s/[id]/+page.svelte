<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeNews2 } from '#lib/engine/news2-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Respiration from '#lib/components/steps/Step3Respiration.svelte';
  import Step4OxygenSaturation from '#lib/components/steps/Step4OxygenSaturation.svelte';
  import Step5OxygenSupport from '#lib/components/steps/Step5OxygenSupport.svelte';
  import Step6BloodPressure from '#lib/components/steps/Step6BloodPressure.svelte';
  import Step7Pulse from '#lib/components/steps/Step7Pulse.svelte';
  import Step8Consciousness from '#lib/components/steps/Step8Consciousness.svelte';
  import Step9Temperature from '#lib/components/steps/Step9Temperature.svelte';
  import Step10Review from '#lib/components/steps/Step10Review.svelte';

  const plural = 'national-early-warning-score-2s';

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
    if (d.context.clinicianName.trim() === '') {
      found.push({ id: 'context-clinicianName', message: 'Recording clinician name is required.' });
    }
    if (d.context.clinicianRole === '') {
      found.push({ id: 'context-clinicianRole', message: 'Clinician role is required.' });
    }
    if (d.context.spo2Scale === '') {
      found.push({ id: 'context-spo2Scale', message: 'SpO2 scale in use is required.' });
    }
    if (d.identification.patientName.trim() === '') {
      found.push({ id: 'identification-patientName', message: 'Patient name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeNews2(assessment.data);
    goto(`/national-early-warning-score-2/${plural}/${id}/report`);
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
    {isNew ? 'New NEWS2 assessment' : `NEWS2 assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the aggregate NEWS2 score and risk band are computed on submit.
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

  <Form novalidate label="NEWS2 assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Respiration />
    </div>
    <div class="contents" data-step="4">
      <Step4OxygenSaturation />
    </div>
    <div class="contents" data-step="5">
      <Step5OxygenSupport />
    </div>
    <div class="contents" data-step="6">
      <Step6BloodPressure />
    </div>
    <div class="contents" data-step="7">
      <Step7Pulse />
    </div>
    <div class="contents" data-step="8">
      <Step8Consciousness />
    </div>
    <div class="contents" data-step="9">
      <Step9Temperature />
    </div>
    <div class="contents" data-step="10">
      <Step10Review />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
