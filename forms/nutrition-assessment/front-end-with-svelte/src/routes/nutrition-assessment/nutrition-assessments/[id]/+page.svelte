<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateNutritionGrade } from '#lib/engine/nutrition-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2AnthropometricMeasurements from '#lib/components/steps/Step2AnthropometricMeasurements.svelte';
  import Step3DietaryHistory from '#lib/components/steps/Step3DietaryHistory.svelte';
  import Step4NutritionalScreening from '#lib/components/steps/Step4NutritionalScreening.svelte';
  import Step5SwallowingOralHealth from '#lib/components/steps/Step5SwallowingOralHealth.svelte';
  import Step6GastrointestinalFunction from '#lib/components/steps/Step6GastrointestinalFunction.svelte';
  import Step7FoodAllergiesIntolerances from '#lib/components/steps/Step7FoodAllergiesIntolerances.svelte';
  import Step8NutritionalRequirements from '#lib/components/steps/Step8NutritionalRequirements.svelte';
  import Step9CurrentNutritionalSupport from '#lib/components/steps/Step9CurrentNutritionalSupport.svelte';
  import Step10CarePlanMonitoring from '#lib/components/steps/Step10CarePlanMonitoring.svelte';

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
    assessment.result = calculateNutritionGrade(assessment.data);
    goto(`/nutrition-assessment/nutrition-assessments/${id}/report`);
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
    {isNew ? 'New nutrition assessment' : `Nutrition assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the MUST score and overall severity are computed on submit.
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

  <Form novalidate label="Nutrition assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2AnthropometricMeasurements />
    </div>
    <div class="contents" data-step="3">
      <Step3DietaryHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4NutritionalScreening />
    </div>
    <div class="contents" data-step="5">
      <Step5SwallowingOralHealth />
    </div>
    <div class="contents" data-step="6">
      <Step6GastrointestinalFunction />
    </div>
    <div class="contents" data-step="7">
      <Step7FoodAllergiesIntolerances />
    </div>
    <div class="contents" data-step="8">
      <Step8NutritionalRequirements />
    </div>
    <div class="contents" data-step="9">
      <Step9CurrentNutritionalSupport />
    </div>
    <div class="contents" data-step="10">
      <Step10CarePlanMonitoring />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
