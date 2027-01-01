<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateConcern } from '#lib/engine/fertility-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ReproductiveHistory from '#lib/components/steps/Step2ReproductiveHistory.svelte';
  import Step3MenstrualCycleHistory from '#lib/components/steps/Step3MenstrualCycleHistory.svelte';
  import Step4MedicalSurgicalHistory from '#lib/components/steps/Step4MedicalSurgicalHistory.svelte';
  import Step5LifestyleFactors from '#lib/components/steps/Step5LifestyleFactors.svelte';
  import Step6MedicationsSupplements from '#lib/components/steps/Step6MedicationsSupplements.svelte';
  import Step7PartnerSemenAnalysis from '#lib/components/steps/Step7PartnerSemenAnalysis.svelte';
  import Step8HormoneProfile from '#lib/components/steps/Step8HormoneProfile.svelte';
  import Step9Investigations from '#lib/components/steps/Step9Investigations.svelte';
  import Step10ClinicalRecommendation from '#lib/components/steps/Step10ClinicalRecommendation.svelte';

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
    if (d.demographics.patientFamilyName.trim() === '') {
      found.push({
        id: 'demographics-patientFamilyName',
        message: 'Patient family name is required.'
      });
    }
    if (d.demographics.patientDateOfBirth === '') {
      found.push({ id: 'demographics-patientDateOfBirth', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateConcern(assessment.data);
    goto(`/fertility-assessment/fertility-assessments/${id}/report`);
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
    {isNew ? 'New fertility assessment' : `Fertility assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the concern level and score are computed on submit.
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

  <Form novalidate label="Fertility assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ReproductiveHistory />
    </div>
    <div class="contents" data-step="3">
      <Step3MenstrualCycleHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4MedicalSurgicalHistory />
    </div>
    <div class="contents" data-step="5">
      <Step5LifestyleFactors />
    </div>
    <div class="contents" data-step="6">
      <Step6MedicationsSupplements />
    </div>
    <div class="contents" data-step="7">
      <Step7PartnerSemenAnalysis />
    </div>
    <div class="contents" data-step="8">
      <Step8HormoneProfile />
    </div>
    <div class="contents" data-step="9">
      <Step9Investigations />
    </div>
    <div class="contents" data-step="10">
      <Step10ClinicalRecommendation />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute concern &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
