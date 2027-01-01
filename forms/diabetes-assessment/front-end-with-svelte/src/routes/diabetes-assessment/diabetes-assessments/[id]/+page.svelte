<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateControl } from '#lib/engine/diabetes-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import Button from '#lib/components/ui/Button.svelte';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1PatientInformation from '#lib/components/steps/Step1PatientInformation.svelte';
  import Step2DiabetesHistory from '#lib/components/steps/Step2DiabetesHistory.svelte';
  import Step3GlycaemicControl from '#lib/components/steps/Step3GlycaemicControl.svelte';
  import Step4Medications from '#lib/components/steps/Step4Medications.svelte';
  import Step5ComplicationsScreening from '#lib/components/steps/Step5ComplicationsScreening.svelte';
  import Step6CardiovascularRisk from '#lib/components/steps/Step6CardiovascularRisk.svelte';
  import Step7SelfCareLifestyle from '#lib/components/steps/Step7SelfCareLifestyle.svelte';
  import Step8PsychologicalWellbeing from '#lib/components/steps/Step8PsychologicalWellbeing.svelte';
  import Step9FootAssessment from '#lib/components/steps/Step9FootAssessment.svelte';
  import Step10ReviewCarePlan from '#lib/components/steps/Step10ReviewCarePlan.svelte';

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
    if (d.patientInformation.fullName.trim() === '') {
      found.push({ id: 'fullName', message: 'Patient name is required.' });
    }
    if (d.patientInformation.dateOfBirth === '') {
      found.push({ id: 'dateOfBirth', message: 'Date of birth is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const { controlLevel, controlScore, firedRules } = calculateControl(assessment.data);
    assessment.result = {
      controlLevel,
      controlScore,
      firedRules,
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/diabetes-assessment/diabetes-assessments/${id}/report`);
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
    {isNew ? 'New diabetes review' : `Diabetes review ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the control level and composite score are computed on submit.
  </p>
  <FormProgress
    label="Review sections"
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

  <Form novalidate label="Diabetes review" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PatientInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2DiabetesHistory />
    </div>
    <div class="contents" data-step="3">
      <Step3GlycaemicControl />
    </div>
    <div class="contents" data-step="4">
      <Step4Medications />
    </div>
    <div class="contents" data-step="5">
      <Step5ComplicationsScreening />
    </div>
    <div class="contents" data-step="6">
      <Step6CardiovascularRisk />
    </div>
    <div class="contents" data-step="7">
      <Step7SelfCareLifestyle />
    </div>
    <div class="contents" data-step="8">
      <Step8PsychologicalWellbeing />
    </div>
    <div class="contents" data-step="9">
      <Step9FootAssessment />
    </div>
    <div class="contents" data-step="10">
      <Step10ReviewCarePlan />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute control &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
