<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeBLS } from '#lib/engine/bls-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1TraineeDetails from '#lib/components/steps/Step1TraineeDetails.svelte';
  import Step2SceneSafetyAssessment from '#lib/components/steps/Step2SceneSafetyAssessment.svelte';
  import Step3ResponsivenessBreathing from '#lib/components/steps/Step3ResponsivenessBreathing.svelte';
  import Step4ActivateEmergencyResponse from '#lib/components/steps/Step4ActivateEmergencyResponse.svelte';
  import Step5ChestCompressions from '#lib/components/steps/Step5ChestCompressions.svelte';
  import Step6AirwayRescueBreaths from '#lib/components/steps/Step6AirwayRescueBreaths.svelte';
  import Step7AEDShockDelivery from '#lib/components/steps/Step7AEDShockDelivery.svelte';
  import Step8TeamDynamicsHandoff from '#lib/components/steps/Step8TeamDynamicsHandoff.svelte';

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
    if (d.traineeDetails.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Trainee family name is required.' });
    }
    if (d.traineeDetails.sessionDate === '') {
      found.push({ id: 'sessionDate', message: 'Session date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeBLS(assessment.data);
    goto(
      `/cardiopulmonary-resuscitation-training/cardiopulmonary-resuscitation-trainings/${id}/report`
    );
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
    {isNew ? 'New BLS skills verification' : `BLS skills verification ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the Pass / Fail outcome and flagged issues are computed on submit.
  </p>
  <FormProgress
    label="Verification sections"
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

  <Form novalidate label="BLS skills verification" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1TraineeDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2SceneSafetyAssessment />
    </div>
    <div class="contents" data-step="3">
      <Step3ResponsivenessBreathing />
    </div>
    <div class="contents" data-step="4">
      <Step4ActivateEmergencyResponse />
    </div>
    <div class="contents" data-step="5">
      <Step5ChestCompressions />
    </div>
    <div class="contents" data-step="6">
      <Step6AirwayRescueBreaths />
    </div>
    <div class="contents" data-step="7">
      <Step7AEDShockDelivery />
    </div>
    <div class="contents" data-step="8">
      <Step8TeamDynamicsHandoff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
