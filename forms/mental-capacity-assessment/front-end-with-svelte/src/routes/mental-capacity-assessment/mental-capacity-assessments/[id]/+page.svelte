<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateGrade } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Context from '#lib/components/steps/Step1Context.svelte';
  import Step2Identification from '#lib/components/steps/Step2Identification.svelte';
  import Step3Decision from '#lib/components/steps/Step3Decision.svelte';
  import Step4Functional from '#lib/components/steps/Step4Functional.svelte';
  import Step5Diagnostic from '#lib/components/steps/Step5Diagnostic.svelte';
  import Step6Safeguards from '#lib/components/steps/Step6Safeguards.svelte';
  import Step7Notes from '#lib/components/steps/Step7Notes.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
    } else {
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (String(d.context.clinicianName ?? '').trim() === '') {
      found.push({ id: 'context-clinicianName', message: 'Assessor name is required.' });
    }
    if (String(d.context.clinicianRole ?? '').trim() === '') {
      found.push({ id: 'context-clinicianRole', message: 'Assessor role is required.' });
    }
    if (String(d.context.careSetting ?? '').trim() === '') {
      found.push({ id: 'context-careSetting', message: 'Care setting is required.' });
    }
    if (String(d.identification.patientIdentifier ?? '').trim() === '') {
      found.push({
        id: 'identification-patientIdentifier',
        message: 'Patient / person identifier is required.'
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
    assessment.result = calculateGrade(assessment.data);
    goto(`/mental-capacity-assessment/mental-capacity-assessments/${id}/report`);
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
    {isNew ? 'New MCA Assessment assessment' : `MCA Assessment assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Decision-specific two-stage Mental Capacity Act 2005 assessment with causative nexus,
    support-principle guard, and best-interests triggers.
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

  <Form novalidate label="Mental Capacity Assessment (MCA 2005)" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Context />
    </div>
    <div class="contents" data-step="2">
      <Step2Identification />
    </div>
    <div class="contents" data-step="3">
      <Step3Decision />
    </div>
    <div class="contents" data-step="4">
      <Step4Functional />
    </div>
    <div class="contents" data-step="5">
      <Step5Diagnostic />
    </div>
    <div class="contents" data-step="6">
      <Step6Safeguards />
    </div>
    <div class="contents" data-step="7">
      <Step7Notes />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute score &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
