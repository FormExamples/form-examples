<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateCertificate } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleCertificates } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1StateAndDecedent from '#lib/components/steps/Step1StateAndDecedent.svelte';
  import Step2Death from '#lib/components/steps/Step2Death.svelte';
  import Step3Certifier from '#lib/components/steps/Step3Certifier.svelte';
  import Step4PartI from '#lib/components/steps/Step4PartI.svelte';
  import Step5PartII from '#lib/components/steps/Step5PartII.svelte';
  import Step6Manner from '#lib/components/steps/Step6Manner.svelte';
  import Step7Injury from '#lib/components/steps/Step7Injury.svelte';
  import Step8Referral from '#lib/components/steps/Step8Referral.svelte';
  import Step9Funeral from '#lib/components/steps/Step9Funeral.svelte';
  import Step10Copies from '#lib/components/steps/Step10Copies.svelte';
  import Step11Summary from '#lib/components/steps/Step11Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample certificate (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleCertificates.find((s) => s.id === id)?.data;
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
    if (d.decedent.decedentName.trim() === '') {
      found.push({
        id: 'decedent-decedentName',
        message: 'Decedent name is required.'
      });
    }
    if (d.partI.causeIaCondition.trim() === '' && d.referral.referredToMedicalExaminer !== 'yes') {
      found.push({
        id: 'partI-causeIaCondition',
        message:
          'Part I line (a) immediate cause is required (unless referred to the medical examiner or coroner).'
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
    assessment.result = validateCertificate(assessment.data);
    goto(
      `/united-states-standard-certificate-of-death/united-states-standard-certificates-of-death/${id}/report`
    );
  }

  function startOver() {
    const seed = sampleCertificates.find((s) => s.id === id)?.data;
    assessment.reset();
    assessment.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New US Standard Certificate of Death' : `Certificate ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the eleven sections; the validity class, derived underlying cause, and flagged issues
    are computed on submit. This is a documentation instrument: there is no numeric score, it does
    not diagnose, and it is not legal advice.
  </p>
  <FormProgress
    label="Certificate sections"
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

  <Form novalidate label="US Standard Certificate of Death" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1StateAndDecedent />
    </div>
    <div class="contents" data-step="2">
      <Step2Death />
    </div>
    <div class="contents" data-step="3">
      <Step3Certifier />
    </div>
    <div class="contents" data-step="4">
      <Step4PartI />
    </div>
    <div class="contents" data-step="5">
      <Step5PartII />
    </div>
    <div class="contents" data-step="6">
      <Step6Manner />
    </div>
    <div class="contents" data-step="7">
      <Step7Injury />
    </div>
    <div class="contents" data-step="8">
      <Step8Referral />
    </div>
    <div class="contents" data-step="9">
      <Step9Funeral />
    </div>
    <div class="contents" data-step="10">
      <Step10Copies />
    </div>
    <div class="contents" data-step="11">
      <Step11Summary />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
