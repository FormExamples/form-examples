<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateRisk } from '#lib/engine/risk-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps, TOTAL_STEPS } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import Button from '#lib/components/ui/Button.svelte';
  import Progress from '#lib/components/ui/Progress.svelte';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2PregnancyDetails from '#lib/components/steps/Step2PregnancyDetails.svelte';
  import Step3ObstetricHistory from '#lib/components/steps/Step3ObstetricHistory.svelte';
  import Step4MedicalHistory from '#lib/components/steps/Step4MedicalHistory.svelte';
  import Step5CurrentSymptoms from '#lib/components/steps/Step5CurrentSymptoms.svelte';
  import Step6VitalSigns from '#lib/components/steps/Step6VitalSigns.svelte';
  import Step7LaboratoryResults from '#lib/components/steps/Step7LaboratoryResults.svelte';
  import Step8LifestyleNutrition from '#lib/components/steps/Step8LifestyleNutrition.svelte';
  import Step9MentalHealth from '#lib/components/steps/Step9MentalHealth.svelte';
  import Step10BirthPlan from '#lib/components/steps/Step10BirthPlan.svelte';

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
    const { riskScore, riskLevel, provisional, firedRules } = calculateRisk(assessment.data);
    assessment.result = {
      riskScore,
      riskLevel,
      provisional,
      firedRules,
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/prenatal-assessment/prenatal-assessments/${id}/report`);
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
    {isNew ? 'New prenatal assessment' : `Prenatal assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the cumulative risk score and risk level are computed on submit.
  </p>
  <Progress label="Assessment sections" value={TOTAL_STEPS} max={TOTAL_STEPS} />
  <StepList label="Assessment sections" current={TOTAL_STEPS}>
    {#each steps as step (step.number)}
      <StepListItem status="finished" label={step.title}>{step.shortTitle}</StepListItem>
    {/each}
  </StepList>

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

  <Form novalidate label="Prenatal assessment" onsubmit={submit}>
    <Step1Demographics />
    <Step2PregnancyDetails />
    <Step3ObstetricHistory />
    <Step4MedicalHistory />
    <Step5CurrentSymptoms />
    <Step6VitalSigns />
    <Step7LaboratoryResults />
    <Step8LifestyleNutrition />
    <Step9MentalHealth />
    <Step10BirthPlan />

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute risk &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
