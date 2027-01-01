<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeAssessment } from '#lib/engine/gaf-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import Button from '#lib/components/ui/Button.svelte';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2PresentingComplaint from '#lib/components/steps/Step2PresentingComplaint.svelte';
  import Step3PsychiatricHistory from '#lib/components/steps/Step3PsychiatricHistory.svelte';
  import Step4MentalStatusExam from '#lib/components/steps/Step4MentalStatusExam.svelte';
  import Step5RiskAssessment from '#lib/components/steps/Step5RiskAssessment.svelte';
  import Step6MoodAndAnxiety from '#lib/components/steps/Step6MoodAndAnxiety.svelte';
  import Step7SubstanceUse from '#lib/components/steps/Step7SubstanceUse.svelte';
  import Step8CurrentMedications from '#lib/components/steps/Step8CurrentMedications.svelte';
  import Step9MedicalHistory from '#lib/components/steps/Step9MedicalHistory.svelte';
  import Step10SocialHistory from '#lib/components/steps/Step10SocialHistory.svelte';
  import Step11CapacityAndConsent from '#lib/components/steps/Step11CapacityAndConsent.svelte';
  import Step12GlobalFunctioning from '#lib/components/steps/Step12GlobalFunctioning.svelte';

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
    goto(`/psychiatry-assessment/psychiatry-assessments/${id}/report`);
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
    {isNew ? 'New psychiatry assessment' : `Psychiatry assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the twelve sections. You rate the GAF; the form does not calculate it. The report lists
    the violence risk, the findings and the flagged issues.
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

  <Form novalidate label="Psychiatry assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2PresentingComplaint />
    </div>
    <div class="contents" data-step="3">
      <Step3PsychiatricHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4MentalStatusExam />
    </div>
    <div class="contents" data-step="5">
      <Step5RiskAssessment />
    </div>
    <div class="contents" data-step="6">
      <Step6MoodAndAnxiety />
    </div>
    <div class="contents" data-step="7">
      <Step7SubstanceUse />
    </div>
    <div class="contents" data-step="8">
      <Step8CurrentMedications />
    </div>
    <div class="contents" data-step="9">
      <Step9MedicalHistory />
    </div>
    <div class="contents" data-step="10">
      <Step10SocialHistory />
    </div>
    <div class="contents" data-step="11">
      <Step11CapacityAndConsent />
    </div>
    <div class="contents" data-step="12">
      <Step12GlobalFunctioning />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">View report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
