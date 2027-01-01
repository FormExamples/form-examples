<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeFMS } from '#lib/engine/fms-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2ReferralInformation from '#lib/components/steps/Step2ReferralInformation.svelte';
  import Step3MovementHistory from '#lib/components/steps/Step3MovementHistory.svelte';
  import Step4DeepSquat from '#lib/components/steps/Step4DeepSquat.svelte';
  import Step5HurdleStep from '#lib/components/steps/Step5HurdleStep.svelte';
  import Step6InLineLunge from '#lib/components/steps/Step6InLineLunge.svelte';
  import Step7ShoulderMobility from '#lib/components/steps/Step7ShoulderMobility.svelte';
  import Step8ActiveStraightLegRaise from '#lib/components/steps/Step8ActiveStraightLegRaise.svelte';
  import Step9TrunkStabilityPushUp from '#lib/components/steps/Step9TrunkStabilityPushUp.svelte';
  import Step10RotaryStability from '#lib/components/steps/Step10RotaryStability.svelte';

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
    assessment.result = {
      ...gradeFMS(assessment.data),
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/kinesiology-assessment/kinesiology-assessments/${id}/report`);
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
    {isNew ? 'New kinesiology assessment' : `Kinesiology assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the composite FMS score and category are computed on submit.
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

  <Form novalidate label="Kinesiology assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2ReferralInformation />
    </div>
    <div class="contents" data-step="3">
      <Step3MovementHistory />
    </div>
    <div class="contents" data-step="4">
      <Step4DeepSquat />
    </div>
    <div class="contents" data-step="5">
      <Step5HurdleStep />
    </div>
    <div class="contents" data-step="6">
      <Step6InLineLunge />
    </div>
    <div class="contents" data-step="7">
      <Step7ShoulderMobility />
    </div>
    <div class="contents" data-step="8">
      <Step8ActiveStraightLegRaise />
    </div>
    <div class="contents" data-step="9">
      <Step9TrunkStabilityPushUp />
    </div>
    <div class="contents" data-step="10">
      <Step10RotaryStability />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
