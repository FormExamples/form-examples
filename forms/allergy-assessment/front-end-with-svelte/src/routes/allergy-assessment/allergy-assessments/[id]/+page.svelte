<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateAllergySeverity, calculateAllergyBurden } from '#lib/engine/allergy-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2AllergyHistory from '#lib/components/steps/Step2AllergyHistory.svelte';
  import Step3DrugAllergies from '#lib/components/steps/Step3DrugAllergies.svelte';
  import Step4FoodAllergies from '#lib/components/steps/Step4FoodAllergies.svelte';
  import Step5EnvironmentalAllergies from '#lib/components/steps/Step5EnvironmentalAllergies.svelte';
  import Step6AnaphylaxisHistory from '#lib/components/steps/Step6AnaphylaxisHistory.svelte';
  import Step7TestingResults from '#lib/components/steps/Step7TestingResults.svelte';
  import Step8CurrentManagement from '#lib/components/steps/Step8CurrentManagement.svelte';
  import Step9Comorbidities from '#lib/components/steps/Step9Comorbidities.svelte';
  import Step10ImpactActionPlan from '#lib/components/steps/Step10ImpactActionPlan.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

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
    if (d.demographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.demographics.dateOfBirth === '') {
      found.push({ id: 'dob', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = {
      ...calculateAllergySeverity(assessment.data),
      allergyBurdenScore: calculateAllergyBurden(assessment.data),
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/allergy-assessment/allergy-assessments/${id}/report`);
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
    {isNew ? 'New allergy assessment' : `Allergy assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the severity grade and burden score are computed on submit.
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

  <Form novalidate label="Allergy assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2AllergyHistory />
    </div>
    <div class="contents" data-step="3">
      <Step3DrugAllergies />
    </div>
    <div class="contents" data-step="4">
      <Step4FoodAllergies />
    </div>
    <div class="contents" data-step="5">
      <Step5EnvironmentalAllergies />
    </div>
    <div class="contents" data-step="6">
      <Step6AnaphylaxisHistory />
    </div>
    <div class="contents" data-step="7">
      <Step7TestingResults />
    </div>
    <div class="contents" data-step="8">
      <Step8CurrentManagement />
    </div>
    <div class="contents" data-step="9">
      <Step9Comorbidities />
    </div>
    <div class="contents" data-step="10">
      <Step10ImpactActionPlan />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
