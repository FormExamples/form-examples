<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateAntenatalRisk } from '#lib/engine/antenatal-grader.js';
  import { steps, TOTAL_STEPS } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary, Progress } from '@lilydesignsystem/svelte-headless';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';

  import Step1MaternalDemographics from '#lib/components/steps/Step1MaternalDemographics.svelte';
  import Step2ObstetricHistory from '#lib/components/steps/Step2ObstetricHistory.svelte';
  import Step3MedicalHistory from '#lib/components/steps/Step3MedicalHistory.svelte';
  import Step4CurrentPregnancyDetails from '#lib/components/steps/Step4CurrentPregnancyDetails.svelte';
  import Step5LifestyleSocialFactors from '#lib/components/steps/Step5LifestyleSocialFactors.svelte';
  import Step6ScreeningTestResults from '#lib/components/steps/Step6ScreeningTestResults.svelte';
  import Step7MentalHealthAssessment from '#lib/components/steps/Step7MentalHealthAssessment.svelte';
  import Step8FetalAssessment from '#lib/components/steps/Step8FetalAssessment.svelte';
  import Step9BirthPreferences from '#lib/components/steps/Step9BirthPreferences.svelte';
  import Step10CarePlanFollowup from '#lib/components/steps/Step10CarePlanFollowup.svelte';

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
    if (d.maternalDemographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.maternalDemographics.dateOfBirth === '') {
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
    assessment.result = calculateAntenatalRisk(assessment.data);
    goto(`/obstetrics-assessment/obstetrics-assessments/${id}/report`);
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
    {isNew ? 'New obstetrics assessment' : `Obstetrics assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the NG201 risk level and care pathway are computed on submit.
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

  <Form novalidate label="Obstetrics assessment" onsubmit={submit}>
    <Step1MaternalDemographics />
    <Step2ObstetricHistory />
    <Step3MedicalHistory />
    <Step4CurrentPregnancyDetails />
    <Step5LifestyleSocialFactors />
    <Step6ScreeningTestResults />
    <Step7MentalHealthAssessment />
    <Step8FetalAssessment />
    <Step9BirthPreferences />
    <Step10CarePlanFollowup />

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute risk &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
