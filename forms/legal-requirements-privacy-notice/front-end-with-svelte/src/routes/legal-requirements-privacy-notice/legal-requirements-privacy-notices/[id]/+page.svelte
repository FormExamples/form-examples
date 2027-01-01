<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import { gradeForm } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import Step1LegalRequirementsPrivacyNotice from '#lib/components/steps/Step1LegalRequirementsPrivacyNotice.svelte';
  import Step2AcknowledgmentSignature from '#lib/components/steps/Step2AcknowledgmentSignature.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample record (existing id) or a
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
    const ack = assessment.data.acknowledgment;
    const found: { id: string; message: string }[] = [];
    if (!ack.agreed) {
      found.push({ id: 'agreed', message: 'You must acknowledge the privacy notice.' });
    }
    if (ack.patientTypedFullName.trim() === '') {
      found.push({ id: 'patientTypedFullName', message: 'Full name is required.' });
    }
    if (ack.patientTypedDate === '') {
      found.push({ id: 'patientTypedDate', message: "Today's date is required." });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = gradeForm(assessment.data);
    goto(`/legal-requirements-privacy-notice/legal-requirements-privacy-notices/${id}/report`);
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
    {isNew ? 'New privacy-notice acknowledgment' : `Privacy-notice acknowledgment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Read the notice, then acknowledge and sign; the completeness status is computed on submit.
  </p>
  <FormProgress
    label="Acknowledgment sections"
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

  <Form novalidate label="Legal requirements privacy notice acknowledgment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1LegalRequirementsPrivacyNotice />
    </div>
    <div class="contents" data-step="2">
      <Step2AcknowledgmentSignature />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Submit &amp; view summary</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
