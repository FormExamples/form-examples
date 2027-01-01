<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateDAS28 } from '#lib/engine/das28-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ChiefComplaint from '#lib/components/steps/Step2ChiefComplaint.svelte';
  import Step3JointAssessment from '#lib/components/steps/Step3JointAssessment.svelte';
  import Step4DiseaseHistory from '#lib/components/steps/Step4DiseaseHistory.svelte';
  import Step5ExtraArticular from '#lib/components/steps/Step5ExtraArticular.svelte';
  import Step6LaboratoryResults from '#lib/components/steps/Step6LaboratoryResults.svelte';
  import Step7CurrentMedications from '#lib/components/steps/Step7CurrentMedications.svelte';
  import Step8Allergies from '#lib/components/steps/Step8Allergies.svelte';
  import Step9FunctionalAssessment from '#lib/components/steps/Step9FunctionalAssessment.svelte';
  import Step10ComorbiditiesSocial from '#lib/components/steps/Step10ComorbiditiesSocial.svelte';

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
    const { das28Score, diseaseActivity, firedRules } = calculateDAS28(assessment.data);
    const additionalFlags = detectAdditionalFlags(assessment.data);
    assessment.result = {
      das28Score,
      diseaseActivity,
      firedRules,
      additionalFlags,
      timestamp: new Date().toISOString()
    };
    goto(`/rheumatology-assessment/rheumatology-assessments/${id}/report`);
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
    {isNew ? 'New rheumatology assessment' : `Rheumatology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the DAS28 score and disease activity are computed on submit.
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

  <Form novalidate label="Rheumatology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ChiefComplaint />
    </div>
    <div class="contents" data-step="3">
      <Step3JointAssessment />
    </div>
    <div class="contents" data-step="4">
      <Step4DiseaseHistory />
    </div>
    <div class="contents" data-step="5">
      <Step5ExtraArticular />
    </div>
    <div class="contents" data-step="6">
      <Step6LaboratoryResults />
    </div>
    <div class="contents" data-step="7">
      <Step7CurrentMedications />
    </div>
    <div class="contents" data-step="8">
      <Step8Allergies />
    </div>
    <div class="contents" data-step="9">
      <Step9FunctionalAssessment />
    </div>
    <div class="contents" data-step="10">
      <Step10ComorbiditiesSocial />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
