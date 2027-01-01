<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateVaccinationGrade } from '#lib/engine/vaccination-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2VaccinationHistory from '#lib/components/steps/Step2VaccinationHistory.svelte';
  import Step3ChildhoodImmunisations from '#lib/components/steps/Step3ChildhoodImmunisations.svelte';
  import Step4OccupationalVaccines from '#lib/components/steps/Step4OccupationalVaccines.svelte';
  import Step5TravelVaccines from '#lib/components/steps/Step5TravelVaccines.svelte';
  import Step6Covid19Vaccination from '#lib/components/steps/Step6Covid19Vaccination.svelte';
  import Step7InfluenzaVaccination from '#lib/components/steps/Step7InfluenzaVaccination.svelte';
  import Step8ContraindicationsAllergies from '#lib/components/steps/Step8ContraindicationsAllergies.svelte';
  import Step9SerologyImmunityTesting from '#lib/components/steps/Step9SerologyImmunityTesting.svelte';
  import Step10ScheduleCompliance from '#lib/components/steps/Step10ScheduleCompliance.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample checklist (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleAssessments.find((s) => s.id === id)?.data;
    if (assessment.id !== id) {
      assessment.loadForId(id, seed);
      errors = [];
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
    assessment.result = calculateVaccinationGrade(assessment.data);
    goto(`/vaccinations-checklist/vaccinations-checklists/${id}/report`);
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
    {isNew ? 'New vaccinations checklist' : `Vaccinations checklist ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the compliance status and overall risk are computed on submit.
  </p>
  <FormProgress
    label="Checklist sections"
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

  <Form novalidate label="Vaccinations checklist" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2VaccinationHistory />
    </div>
    <div class="contents" data-step="3">
      <Step3ChildhoodImmunisations />
    </div>
    <div class="contents" data-step="4">
      <Step4OccupationalVaccines />
    </div>
    <div class="contents" data-step="5">
      <Step5TravelVaccines />
    </div>
    <div class="contents" data-step="6">
      <Step6Covid19Vaccination />
    </div>
    <div class="contents" data-step="7">
      <Step7InfluenzaVaccination />
    </div>
    <div class="contents" data-step="8">
      <Step8ContraindicationsAllergies />
    </div>
    <div class="contents" data-step="9">
      <Step9SerologyImmunityTesting />
    </div>
    <div class="contents" data-step="10">
      <Step10ScheduleCompliance />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute compliance &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
