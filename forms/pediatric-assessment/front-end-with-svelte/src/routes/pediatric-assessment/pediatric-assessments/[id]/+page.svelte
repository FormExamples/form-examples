<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculatePediatricGrade } from '#lib/engine/dev-grader.js';
  import { steps, TOTAL_STEPS } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import { Button, ErrorSummary, Form, Progress } from '@lilydesignsystem/svelte-headless';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2BirthHistory from '#lib/components/steps/Step2BirthHistory.svelte';
  import Step3GrowthNutrition from '#lib/components/steps/Step3GrowthNutrition.svelte';
  import Step4DevelopmentalMilestones from '#lib/components/steps/Step4DevelopmentalMilestones.svelte';
  import Step5ImmunizationStatus from '#lib/components/steps/Step5ImmunizationStatus.svelte';
  import Step6MedicalHistory from '#lib/components/steps/Step6MedicalHistory.svelte';
  import Step7CurrentMedications from '#lib/components/steps/Step7CurrentMedications.svelte';
  import Step8FamilyHistory from '#lib/components/steps/Step8FamilyHistory.svelte';
  import Step9SocialEnvironmental from '#lib/components/steps/Step9SocialEnvironmental.svelte';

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
    if (d.demographics.childFamilyName.trim() === '') {
      found.push({ id: 'childFamilyName', message: "Child's family name is required." });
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
    assessment.result = calculatePediatricGrade(assessment.data);
    goto(`/pediatric-assessment/pediatric-assessments/${id}/report`);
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
    {isNew ? 'New pediatric assessment' : `Pediatric assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the developmental screen result and flagged issues are computed on
    submit.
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

  <Form label="Pediatric assessment" onsubmit={submit}>
    <Step1Demographics />
    <Step2BirthHistory />
    <Step3GrowthNutrition />
    <Step4DevelopmentalMilestones />
    <Step5ImmunizationStatus />
    <Step6MedicalHistory />
    <Step7CurrentMedications />
    <Step8FamilyHistory />
    <Step9SocialEnvironmental />

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute screen &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
