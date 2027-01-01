<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { triage } from '#lib/engine/ed-triage-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Arrival from '#lib/components/steps/Step2Arrival.svelte';
  import Step3Identification from '#lib/components/steps/Step3Identification.svelte';
  import Step4Complaint from '#lib/components/steps/Step4Complaint.svelte';
  import Step5Vitals from '#lib/components/steps/Step5Vitals.svelte';
  import Step6Pain from '#lib/components/steps/Step6Pain.svelte';
  import Step7Discriminators from '#lib/components/steps/Step7Discriminators.svelte';
  import Step8Review from '#lib/components/steps/Step8Review.svelte';

  const plural = 'emergency-department-triage-notes';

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
    if (d.context.nurseName.trim() === '') {
      found.push({ id: 'context-nurseName', message: 'Triage nurse name is required.' });
    }
    if (d.context.careSetting === '') {
      found.push({ id: 'context-careSetting', message: 'Care setting is required.' });
    }
    if (d.identification.patientIdentifier.trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient identifier is required.'
      });
    }
    if (d.complaint.presentingComplaint.trim() === '') {
      found.push({
        id: 'complaint-presentingComplaint',
        message: 'Presenting complaint is required.'
      });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = triage(assessment.data);
    goto(`/emergency-department-triage-note/${plural}/${id}/report`);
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
    {isNew ? 'New ED triage note' : `ED triage note ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eight sections; the Manchester Triage System priority level is computed on submit.
  </p>
  <FormProgress
    label="Triage sections"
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

  <Form novalidate label="ED triage note" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Arrival />
    </div>
    <div class="contents" data-step="3">
      <Step3Identification />
    </div>
    <div class="contents" data-step="4">
      <Step4Complaint />
    </div>
    <div class="contents" data-step="5">
      <Step5Vitals />
    </div>
    <div class="contents" data-step="6">
      <Step6Pain />
    </div>
    <div class="contents" data-step="7">
      <Step7Discriminators />
    </div>
    <div class="contents" data-step="8">
      <Step8Review />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Classify triage &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
