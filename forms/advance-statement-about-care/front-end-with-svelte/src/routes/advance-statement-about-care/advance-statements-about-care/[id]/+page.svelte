<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateCompleteness } from '#lib/engine/completeness-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1PersonalInformation from '#lib/components/steps/Step1PersonalInformation.svelte';
  import Step2StatementContext from '#lib/components/steps/Step2StatementContext.svelte';
  import Step3ValuesBeliefs from '#lib/components/steps/Step3ValuesBeliefs.svelte';
  import Step4CarePreferences from '#lib/components/steps/Step4CarePreferences.svelte';
  import Step5MedicalTreatmentWishes from '#lib/components/steps/Step5MedicalTreatmentWishes.svelte';
  import Step6CommunicationPreferences from '#lib/components/steps/Step6CommunicationPreferences.svelte';
  import Step7PeopleImportantToMe from '#lib/components/steps/Step7PeopleImportantToMe.svelte';
  import Step8PracticalMatters from '#lib/components/steps/Step8PracticalMatters.svelte';
  import Step9SignaturesWitnesses from '#lib/components/steps/Step9SignaturesWitnesses.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample statement (existing id) or a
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
    if (d.personalInformation.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Patient family name is required.' });
    }
    if (d.personalInformation.dateOfBirth === '') {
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
    assessment.result = calculateCompleteness(assessment.data);
    goto(`/advance-statement-about-care/advance-statements-about-care/${id}/report`);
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
    {isNew ? 'New advance statement' : `Advance statement ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the completeness assessment and flagged issues are computed on
    submit.
  </p>
  <FormProgress
    label="Statement sections"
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

  <Form novalidate label="Advance statement" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1PersonalInformation />
    </div>
    <div class="contents" data-step="2">
      <Step2StatementContext />
    </div>
    <div class="contents" data-step="3">
      <Step3ValuesBeliefs />
    </div>
    <div class="contents" data-step="4">
      <Step4CarePreferences />
    </div>
    <div class="contents" data-step="5">
      <Step5MedicalTreatmentWishes />
    </div>
    <div class="contents" data-step="6">
      <Step6CommunicationPreferences />
    </div>
    <div class="contents" data-step="7">
      <Step7PeopleImportantToMe />
    </div>
    <div class="contents" data-step="8">
      <Step8PracticalMatters />
    </div>
    <div class="contents" data-step="9">
      <Step9SignaturesWitnesses />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Assess completeness &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
