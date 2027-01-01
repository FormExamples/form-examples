<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateACT } from '#lib/engine/act-grader.js';
  import { detectAdditionalFlags } from '#lib/engine/flagged-issues.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2SymptomFrequency from '#lib/components/steps/Step2SymptomFrequency.svelte';
  import Step3LungFunction from '#lib/components/steps/Step3LungFunction.svelte';
  import Step4Triggers from '#lib/components/steps/Step4Triggers.svelte';
  import Step5CurrentMedications from '#lib/components/steps/Step5CurrentMedications.svelte';
  import Step6Allergies from '#lib/components/steps/Step6Allergies.svelte';
  import Step7ExacerbationHistory from '#lib/components/steps/Step7ExacerbationHistory.svelte';
  import Step8Comorbidities from '#lib/components/steps/Step8Comorbidities.svelte';
  import Step9SocialHistory from '#lib/components/steps/Step9SocialHistory.svelte';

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
    const act = calculateACT(assessment.data);
    assessment.result = {
      ...act,
      additionalFlags: detectAdditionalFlags(assessment.data),
      timestamp: new Date().toISOString()
    };
    goto(`/asthma-assessment/asthma-assessments/${id}/report`);
  }

  let importError = $state('');

  async function importAssessment(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    importError = '';
    if (!file || !confirm('Replace the current answers with the imported assessment?')) return;
    const recordId = assessment.id;
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('File too large');
      const raw = JSON.parse(await file.text());
      if (assessment.id !== recordId) return;
      assessment.importData(raw);
      errors = [];
    } catch {
      importError = 'Choose a valid asthma assessment JSON file of 2 MB or less.';
    }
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
    {isNew ? 'New asthma assessment' : `Asthma assessment ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the ACT score and control level are computed on submit.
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

  <label>
    Import JSON
    <input
      type="file"
      accept="application/json,.json"
      onchange={(event) => importAssessment(event.currentTarget)}
    />
  </label>
  {#if importError}<p role="alert">{importError}</p>{/if}
  <RestoreBanner show={assessment.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Asthma assessment" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2SymptomFrequency />
    </div>
    <div class="contents" data-step="3">
      <Step3LungFunction />
    </div>
    <div class="contents" data-step="4">
      <Step4Triggers />
    </div>
    <div class="contents" data-step="5">
      <Step5CurrentMedications />
    </div>
    <div class="contents" data-step="6">
      <Step6Allergies />
    </div>
    <div class="contents" data-step="7">
      <Step7ExacerbationHistory />
    </div>
    <div class="contents" data-step="8">
      <Step8Comorbidities />
    </div>
    <div class="contents" data-step="9">
      <Step9SocialHistory />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
