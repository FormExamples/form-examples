<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/risk-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1 from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2 from '#lib/components/steps/Step2DemographicsEthnicity.svelte';
  import Step3 from '#lib/components/steps/Step3BloodPressure.svelte';
  import Step4 from '#lib/components/steps/Step4Cholesterol.svelte';
  import Step5 from '#lib/components/steps/Step5MedicalConditions.svelte';
  import Step6 from '#lib/components/steps/Step6FamilyHistory.svelte';
  import Step7 from '#lib/components/steps/Step7SmokingAlcohol.svelte';
  import Step8 from '#lib/components/steps/Step8PhysicalActivityDiet.svelte';
  import Step9 from '#lib/components/steps/Step9BodyMeasurements.svelte';
  import Step10 from '#lib/components/steps/Step10ReviewCalculate.svelte';

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample check (existing id) or a blank
  // draft (new).
  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
    } else {
      // Back can reopen a submitted draft. Forward must not reuse its old grade.
      assessment.result = null;
    }
  });

  const errorEntries = $derived(Object.entries(assessment.errors));

  function validate(): Record<string, string> {
    const e: Record<string, string> = {};
    if (assessment.data.demographicsEthnicity.age === null) {
      e['step-2-age'] = 'Enter the patient age';
    }
    if (!assessment.data.demographicsEthnicity.sex) {
      e['step-2-sex'] = 'Select the patient sex';
    }
    return e;
  }

  function submit() {
    const errors = validate();
    assessment.errors = errors;
    if (Object.keys(errors).length > 0) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeAssessment(assessment.data);
    goto(`/heart-health-check/heart-health-checks/${id}/report`);
  }

  function startOver() {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New heart health check' : `Heart health check ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the report lists findings, flags, and any QRISK3 inputs still needed.
  </p>
  <FormProgress
    label="Check sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={assessment.data}
  />

  {#if errorEntries.length > 0}
    <ErrorSummary title="Please fix the following before submitting" class="mb-6">
      <ul>
        {#each errorEntries as [eid, message] (eid)}
          <li><a href={`#${eid}`}>{message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  {/if}

  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Heart health check" onsubmit={submit}>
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
      <Button type="submit" data-variant="primary">Calculate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
