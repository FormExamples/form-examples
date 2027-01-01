<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateSymptomScore } from '#lib/engine/symptom-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import { Button, Form } from '@lilydesignsystem/svelte-headless';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ChiefComplaint from '#lib/components/steps/Step2ChiefComplaint.svelte';
  import Step3MenstrualHistory from '#lib/components/steps/Step3MenstrualHistory.svelte';
  import Step4GynecologicalSymptoms from '#lib/components/steps/Step4GynecologicalSymptoms.svelte';
  import Step5CervicalScreening from '#lib/components/steps/Step5CervicalScreening.svelte';
  import Step6ObstetricHistory from '#lib/components/steps/Step6ObstetricHistory.svelte';
  import Step7SexualHealth from '#lib/components/steps/Step7SexualHealth.svelte';
  import Step8MedicalHistory from '#lib/components/steps/Step8MedicalHistory.svelte';
  import Step9CurrentMedications from '#lib/components/steps/Step9CurrentMedications.svelte';
  import Step10FamilyHistory from '#lib/components/steps/Step10FamilyHistory.svelte';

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
    const { symptomCategoryLabel, ...grade } = calculateSymptomScore(assessment.data);
    assessment.result = {
      ...grade,
      symptomCategory: symptomCategoryLabel,
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/gynecology-assessment/gynecology-assessments/${id}/report`);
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
    {isNew ? 'New gynecology assessment' : `Gynecology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the symptom severity score and category are computed on submit.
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

  <Form label="Gynecology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ChiefComplaint />
    </div>
    <div class="contents" data-step="3">
      <Step3MenstrualHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4GynecologicalSymptoms />
    </div>
    <div class="contents" data-step="5">
      <Step5CervicalScreening />
    </div>
    <div class="contents" data-step="6">
      <Step6ObstetricHistory />
    </div>
    <div class="contents" data-step="7">
      <Step7SexualHealth />
    </div>
    <div class="contents" data-step="8">
      <Step8MedicalHistory />
    </div>
    <div class="contents" data-step="9">
      <Step9CurrentMedications />
    </div>
    <div class="contents" data-step="10">
      <Step10FamilyHistory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
