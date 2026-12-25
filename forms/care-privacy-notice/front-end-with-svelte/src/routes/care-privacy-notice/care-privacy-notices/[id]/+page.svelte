<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { grade } from '#lib/engine/grader.js';
  import { steps, TOTAL_STEPS } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary, Progress } from '@lilydesignsystem/svelte-headless';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';

  import Step1PracticeConfiguration from '#lib/components/steps/Step1PracticeConfiguration.svelte';
  import Step2PrivacyNotice from '#lib/components/steps/Step2PrivacyNotice.svelte';
  import Step3AcknowledgmentSignature from '#lib/components/steps/Step3AcknowledgmentSignature.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample acknowledgment (existing id)
  // or a blank draft (new).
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
    if (d.config.practiceName.trim() === '') {
      found.push({ id: 'practiceName', message: 'Practice name is required.' });
    }
    if (d.config.practiceAddress.trim() === '') {
      found.push({ id: 'practiceAddress', message: 'Practice address is required.' });
    }
    if (d.config.dpoName.trim() === '') {
      found.push({ id: 'dpoName', message: 'Data Protection Officer name is required.' });
    }
    if (d.config.dpoContactDetails.trim() === '') {
      found.push({
        id: 'dpoContactDetails',
        message: 'Data Protection Officer contact details are required.'
      });
    }
    if (!d.acknowledgment.checked) {
      found.push({ id: 'checked', message: 'The patient must acknowledge the privacy notice.' });
    }
    if (d.acknowledgment.patientName.trim() === '') {
      found.push({ id: 'patientName', message: 'The patient must type their full name.' });
    }
    if (d.acknowledgment.date === '') {
      found.push({ id: 'date', message: "Today's date is required." });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    const timestamp = new Date().toISOString();
    assessment.data.submittedAt = timestamp;
    assessment.result = { ...grade(assessment.data), timestamp };
    goto(`/care-privacy-notice/care-privacy-notices/${id}/report`);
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
    {isNew ? 'New privacy notice' : `Privacy notice ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the three sections; the completeness status is computed on submit.
  </p>
  <Progress label="Notice sections" value={TOTAL_STEPS} max={TOTAL_STEPS} />
  <StepList label="Notice sections" current={TOTAL_STEPS}>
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

  <Form novalidate label="Care privacy notice" onsubmit={submit}>
    <Step1PracticeConfiguration />
    <Step2PrivacyNotice />
    <Step3AcknowledgmentSignature />

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view summary</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
