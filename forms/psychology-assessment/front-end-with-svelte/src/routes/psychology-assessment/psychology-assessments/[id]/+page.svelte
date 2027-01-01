<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateDass21 } from '#lib/engine/dass21-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import Button from '#lib/components/ui/Button.svelte';
  import Alert from '@lilydesignsystem/svelte-headless/Alert';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ReasonForAssessment from '#lib/components/steps/Step2ReasonForAssessment.svelte';
  import Step3DassDepression from '#lib/components/steps/Step3DassDepression.svelte';
  import Step4DassAnxiety from '#lib/components/steps/Step4DassAnxiety.svelte';
  import Step5DassStress from '#lib/components/steps/Step5DassStress.svelte';
  import Step6FunctionalImpact from '#lib/components/steps/Step6FunctionalImpact.svelte';
  import Step7RiskScreen from '#lib/components/steps/Step7RiskScreen.svelte';
  import Step8SupportAndHistory from '#lib/components/steps/Step8SupportAndHistory.svelte';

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
    const { depression, anxiety, stress, firedRules } = calculateDass21(assessment.data);
    const additionalFlags = detectAdditionalFlags(assessment.data, depression, anxiety, stress);
    assessment.result = {
      depression,
      anxiety,
      stress,
      firedRules,
      additionalFlags,
      timestamp: new Date().toISOString()
    };
    goto(`/psychology-assessment/psychology-assessments/${id}/report`);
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
    {isNew ? 'New psychology assessment' : `Psychology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the DASS-21 subscale severities and safety flags are computed on
    submit.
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

  <Alert type="info">
    This single-page questionnaire collects your demographics, the DASS-21 (a validated screen of
    depression, anxiety, and stress), and a brief safety screen. Your responses generate a clinical
    report; if any urgent concerns are flagged, your clinician will be alerted.
  </Alert>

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

  <Form novalidate label="Psychology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ReasonForAssessment />
    </div>
    <div class="contents" data-step="3">
      <Step3DassDepression />
    </div>
    <div class="contents" data-step="4">
      <Step4DassAnxiety />
    </div>
    <div class="contents" data-step="5">
      <Step5DassStress />
    </div>
    <div class="contents" data-step="6">
      <Step6FunctionalImpact />
    </div>
    <div class="contents" data-step="7">
      <Step7RiskScreen />
    </div>
    <div class="contents" data-step="8">
      <Step8SupportAndHistory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute scores &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
