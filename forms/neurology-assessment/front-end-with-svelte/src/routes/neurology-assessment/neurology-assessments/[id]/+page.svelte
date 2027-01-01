<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/nihss-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import { Button, ErrorSummary, Form } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ChiefComplaint from '#lib/components/steps/Step2ChiefComplaint.svelte';
  import Step3NIHSSAssessment from '#lib/components/steps/Step3NIHSSAssessment.svelte';
  import Step4HeadacheAssessment from '#lib/components/steps/Step4HeadacheAssessment.svelte';
  import Step5SeizureHistory from '#lib/components/steps/Step5SeizureHistory.svelte';
  import Step6MotorSensoryExam from '#lib/components/steps/Step6MotorSensoryExam.svelte';
  import Step7CognitiveAssessment from '#lib/components/steps/Step7CognitiveAssessment.svelte';
  import Step8CurrentMedications from '#lib/components/steps/Step8CurrentMedications.svelte';
  import Step9DiagnosticResults from '#lib/components/steps/Step9DiagnosticResults.svelte';
  import Step10FunctionalSocial from '#lib/components/steps/Step10FunctionalSocial.svelte';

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
    assessment.result = gradeAssessment(assessment.data);
    goto(`/neurology-assessment/neurology-assessments/${id}/report`);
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
    {isNew ? 'New neurology assessment' : `Neurology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the NIHSS score, severity band, and flags are computed on submit.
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

  <Form label="Neurology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ChiefComplaint />
    </div>
    <div class="contents" data-step="3">
      <Step3NIHSSAssessment />
    </div>
    <div class="contents" data-step="4">
      <Step4HeadacheAssessment />
    </div>
    <div class="contents" data-step="5">
      <Step5SeizureHistory />
    </div>
    <div class="contents" data-step="6">
      <Step6MotorSensoryExam />
    </div>
    <div class="contents" data-step="7">
      <Step7CognitiveAssessment />
    </div>
    <div class="contents" data-step="8">
      <Step8CurrentMedications />
    </div>
    <div class="contents" data-step="9">
      <Step9DiagnosticResults />
    </div>
    <div class="contents" data-step="10">
      <Step10FunctionalSocial />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
