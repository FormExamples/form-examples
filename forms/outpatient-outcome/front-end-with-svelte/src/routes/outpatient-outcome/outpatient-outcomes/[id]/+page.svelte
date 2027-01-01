<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeOOCG } from '#lib/engine/oocg-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button } from '@lilydesignsystem/svelte-headless';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1PatientDetails from '#lib/components/steps/Step1PatientDetails.svelte';
  import Step2EncounterDetails from '#lib/components/steps/Step2EncounterDetails.svelte';
  import Step3OperationalEfficiency from '#lib/components/steps/Step3OperationalEfficiency.svelte';
  import Step4ClinicalOutcome from '#lib/components/steps/Step4ClinicalOutcome.svelte';
  import Step5EQ5D5L from '#lib/components/steps/Step5EQ5D5L.svelte';
  import Step6GRC from '#lib/components/steps/Step6GRC.svelte';
  import Step7PROMIS from '#lib/components/steps/Step7PROMIS.svelte';
  import Step8FFT from '#lib/components/steps/Step8FFT.svelte';
  import Step9FollowupPlan from '#lib/components/steps/Step9FollowupPlan.svelte';
  import Step10SignOff from '#lib/components/steps/Step10SignOff.svelte';
  import Step11ReviewSubmit from '#lib/components/steps/Step11ReviewSubmit.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample report (existing id) or a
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
    if (d.patientDetails.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.patientDetails.dateOfBirth === '') {
      found.push({ id: 'dateOfBirth', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeOOCG(assessment.data);
    goto(`/outpatient-outcome/outpatient-outcomes/${id}/report`);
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
    {isNew ? 'New outpatient outcome report' : `Outpatient outcome report ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eleven sections; the OOCG domain grades and overall grade are computed on submit.
  </p>
  <FormProgress
    label="Report sections"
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

  <Form novalidate label="Outpatient outcome report" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2EncounterDetails />
    </div>
    <div class="contents" data-step="3">
      <Step3OperationalEfficiency />
    </div>
    <div class="contents" data-step="4">
      <Step4ClinicalOutcome />
    </div>
    <div class="contents" data-step="5">
      <Step5EQ5D5L />
    </div>
    <div class="contents" data-step="6">
      <Step6GRC />
    </div>
    <div class="contents" data-step="7">
      <Step7PROMIS />
    </div>
    <div class="contents" data-step="8">
      <Step8FFT />
    </div>
    <div class="contents" data-step="9">
      <Step9FollowupPlan />
    </div>
    <div class="contents" data-step="10">
      <Step10SignOff />
    </div>
    <div class="contents" data-step="11">
      <Step11ReviewSubmit />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
