<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateSofaGrade } from '#lib/engine/sofa-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Baseline from '#lib/components/steps/Step2Baseline.svelte';
  import Step3Respiration from '#lib/components/steps/Step3Respiration.svelte';
  import Step4Coagulation from '#lib/components/steps/Step4Coagulation.svelte';
  import Step5Liver from '#lib/components/steps/Step5Liver.svelte';
  import Step6Cardiovascular from '#lib/components/steps/Step6Cardiovascular.svelte';
  import Step7Cns from '#lib/components/steps/Step7Cns.svelte';
  import Step8Renal from '#lib/components/steps/Step8Renal.svelte';
  import Step9Summary from '#lib/components/steps/Step9Summary.svelte';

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
    if (d.context.assessorName.trim() === '') {
      found.push({ id: 'context-assessorName', message: 'Assessing clinician name is required.' });
    }
    if (d.context.careLocation === '') {
      found.push({ id: 'context-careLocation', message: 'Care location is required.' });
    }
    if (d.baseline.patientIdentifier.trim() === '') {
      found.push({
        id: 'baseline-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.baseline.sex === '') {
      found.push({ id: 'baseline-sex', message: 'Sex is required.' });
    }
    if (d.baseline.suspectedInfection === '') {
      found.push({
        id: 'baseline-suspectedInfection',
        message: 'Suspected or confirmed infection is required.'
      });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateSofaGrade(assessment.data);
    goto(`/sequential-organ-failure-assessment/sequential-organ-failure-assessments/${id}/report`);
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
    {isNew ? 'New SOFA assessment' : `SOFA assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the total SOFA score and mortality band are computed on submit.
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

  <Form novalidate label="SOFA assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Baseline />
    </div>
    <div class="contents" data-step="3">
      <Step3Respiration />
    </div>
    <div class="contents" data-step="4">
      <Step4Coagulation />
    </div>
    <div class="contents" data-step="5">
      <Step5Liver />
    </div>
    <div class="contents" data-step="6">
      <Step6Cardiovascular />
    </div>
    <div class="contents" data-step="7">
      <Step7Cns />
    </div>
    <div class="contents" data-step="8">
      <Step8Renal />
    </div>
    <div class="contents" data-step="9">
      <Step9Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
