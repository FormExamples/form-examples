<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateRisk } from '#lib/engine/risk-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1 from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2 from '#lib/components/steps/Step2Demographics.svelte';
  import Step3 from '#lib/components/steps/Step3BloodPressure.svelte';
  import Step4 from '#lib/components/steps/Step4CholesterolLipids.svelte';
  import Step5 from '#lib/components/steps/Step5MetabolicHealth.svelte';
  import Step6 from '#lib/components/steps/Step6RenalFunction.svelte';
  import Step7 from '#lib/components/steps/Step7SmokingHistory.svelte';
  import Step8 from '#lib/components/steps/Step8MedicalHistory.svelte';
  import Step9 from '#lib/components/steps/Step9CurrentMedications.svelte';
  import Step10 from '#lib/components/steps/Step10ReviewCalculate.svelte';

  const plural = 'predicting-risk-of-cardiovascular-disease-events-records';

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
    if (d.demographics.age === null) {
      found.push({ id: 'step-2-age', message: 'Patient age is required.' });
    }
    if (d.demographics.sex === '') {
      found.push({ id: 'step-2-sex', message: 'Patient sex is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateRisk(assessment.data);
    goto(`/predicting-risk-of-cardiovascular-disease-events/${plural}/${id}/report`);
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
    {isNew ? 'New CVD risk assessment' : `CVD risk assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the PREVENT risk category and 10-/30-year risk are computed on
    submit.
  </p>
  <FormProgress
    label="Assessment sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.title,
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

  <Form novalidate label="CVD risk assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1 />
    </div>
    <div class="contents" data-step="2">
      <Step2 />
    </div>
    <div class="contents" data-step="3">
      <Step3 />
    </div>
    <div class="contents" data-step="4">
      <Step4 />
    </div>
    <div class="contents" data-step="5">
      <Step5 />
    </div>
    <div class="contents" data-step="6">
      <Step6 />
    </div>
    <div class="contents" data-step="7">
      <Step7 />
    </div>
    <div class="contents" data-step="8">
      <Step8 />
    </div>
    <div class="contents" data-step="9">
      <Step9 />
    </div>
    <div class="contents" data-step="10">
      <Step10 />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute risk &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
