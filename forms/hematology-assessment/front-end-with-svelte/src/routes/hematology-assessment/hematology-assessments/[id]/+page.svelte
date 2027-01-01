<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/hematology-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PatientInformation from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2BloodCountAnalysis from '#lib/components/steps/Step2BloodCountAnalysis.svelte';
  import Step3CoagulationStudies from '#lib/components/steps/Step3CoagulationStudies.svelte';
  import Step4PeripheralBloodFilm from '#lib/components/steps/Step4PeripheralBloodFilm.svelte';
  import Step5IronStudies from '#lib/components/steps/Step5IronStudies.svelte';
  import Step6HemoglobinopathyScreening from '#lib/components/steps/Step6HemoglobinopathyScreening.svelte';
  import Step7BoneMarrowAssessment from '#lib/components/steps/Step7BoneMarrowAssessment.svelte';
  import Step8TransfusionHistory from '#lib/components/steps/Step8TransfusionHistory.svelte';
  import Step9TreatmentMedications from '#lib/components/steps/Step9TreatmentMedications.svelte';
  import Step10ClinicalReview from '#lib/components/steps/Step10ClinicalReview.svelte';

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
    if (d.patientInformation.patientName.trim() === '') {
      found.push({ id: 'patientName', message: 'Patient name is required.' });
    }
    if (d.patientInformation.dateOfBirth === '') {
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
    assessment.result = gradeAssessment(assessment.data);
    goto(`/hematology-assessment/hematology-assessments/${id}/report`);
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
    {isNew ? 'New hematology assessment' : `Hematology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the composite abnormality score and classification are computed on
    submit.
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

  <Form novalidate label="Hematology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2BloodCountAnalysis />
    </div>
    <div class="contents" data-step="3">
      <Step3CoagulationStudies />
    </div>
    <div class="contents" data-step="4">
      <Step4PeripheralBloodFilm />
    </div>
    <div class="contents" data-step="5">
      <Step5IronStudies />
    </div>
    <div class="contents" data-step="6">
      <Step6HemoglobinopathyScreening />
    </div>
    <div class="contents" data-step="7">
      <Step7BoneMarrowAssessment />
    </div>
    <div class="contents" data-step="8">
      <Step8TransfusionHistory />
    </div>
    <div class="contents" data-step="9">
      <Step9TreatmentMedications />
    </div>
    <div class="contents" data-step="10">
      <Step10ClinicalReview />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
