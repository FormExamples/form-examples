<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { store } from '#lib/stores/fitnote.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { gradeFitNote } from '#lib/engine/grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleFitNotes } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Issuer from '#lib/components/steps/Step1Issuer.svelte';
  import Step2Patient from '#lib/components/steps/Step2Patient.svelte';
  import Step3Assessment from '#lib/components/steps/Step3Assessment.svelte';
  import Step4Diagnosis from '#lib/components/steps/Step4Diagnosis.svelte';
  import Step5FitnessForWork from '#lib/components/steps/Step5FitnessForWork.svelte';
  import Step6Adaptations from '#lib/components/steps/Step6Adaptations.svelte';
  import Step7Comments from '#lib/components/steps/Step7Comments.svelte';
  import Step8Period from '#lib/components/steps/Step8Period.svelte';
  import Step9FollowUp from '#lib/components/steps/Step9FollowUp.svelte';
  import Step10SignOff from '#lib/components/steps/Step10SignOff.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample fit note (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleFitNotes.find((s) => s.id === id)?.data;
    if (store.id !== id) {
      store.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = store.data;
    const found: { id: string; message: string }[] = [];
    if (d.clinician.name.trim() === '') {
      found.push({ id: 'clinician-name', message: 'Issuer name is required (DWP policy 3.7).' });
    }
    if (d.clinician.profession === '') {
      found.push({
        id: 'clinician-profession',
        message: 'Issuer profession is required (DWP policy 3.7).'
      });
    }
    if (d.medicalPractice.postalAddressAsFullText.trim() === '') {
      found.push({
        id: 'practice-address',
        message: 'Practice address is required (DWP policy 3.7).'
      });
    }
    if (d.patient.name.trim() === '') {
      found.push({ id: 'patient-name', message: 'Patient name is required.' });
    }
    if (d.fitnessForWork === '') {
      found.push({ id: 'fitnessForWork', message: 'Fitness for work selection is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    store.result = gradeFitNote(store.data);
    goto(
      `/united-kingdom-statement-of-fitness-for-work/united-kingdom-statements-of-fitness-for-work/${id}/report`
    );
  }

  function startOver() {
    const seed = sampleFitNotes.find((s) => s.id === id)?.data;
    store.reset();
    store.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New fit note' : `Fit note ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the fitness category, period compliance, validity, and recommendation
    are computed on submit.
  </p>
  <FormProgress
    label="Fit-note sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={store.data}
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

  <RestoreBanner show={store.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="UK Statement of Fitness for Work" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Issuer />
    </div>
    <div class="contents" data-step="2">
      <Step2Patient />
    </div>
    <div class="contents" data-step="3">
      <Step3Assessment />
    </div>
    <div class="contents" data-step="4">
      <Step4Diagnosis />
    </div>
    <div class="contents" data-step="5">
      <Step5FitnessForWork />
    </div>
    <div class="contents" data-step="6">
      <Step6Adaptations />
    </div>
    <div class="contents" data-step="7">
      <Step7Comments />
    </div>
    <div class="contents" data-step="8">
      <Step8Period />
    </div>
    <div class="contents" data-step="9">
      <Step9FollowUp />
    </div>
    <div class="contents" data-step="10">
      <Step10SignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute grade &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
