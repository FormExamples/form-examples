<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateOnboardingGrade } from '#lib/engine/onboarding-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Demographics from '#lib/components/steps/Step1Demographics.svelte';
  import Step2PreEmploymentChecks from '#lib/components/steps/Step2PreEmploymentChecks.svelte';
  import Step3OccupationalHealth from '#lib/components/steps/Step3OccupationalHealth.svelte';
  import Step4MandatoryTraining from '#lib/components/steps/Step4MandatoryTraining.svelte';
  import Step5ProfessionalRegistration from '#lib/components/steps/Step5ProfessionalRegistration.svelte';
  import Step6ITSystemsAccess from '#lib/components/steps/Step6ITSystemsAccess.svelte';
  import Step7UniformIDBadge from '#lib/components/steps/Step7UniformIDBadge.svelte';
  import Step8InductionProgramme from '#lib/components/steps/Step8InductionProgramme.svelte';
  import Step9ProbationSupervision from '#lib/components/steps/Step9ProbationSupervision.svelte';
  import Step10SignOffCompliance from '#lib/components/steps/Step10SignOffCompliance.svelte';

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
    } else {
      // Back can reopen a submitted draft. Forward must not reuse its old grade.
      assessment.result = null;
    }
  });

  function validate(): boolean {
    const d = assessment.data;
    const found: { id: string; message: string }[] = [];
    if (d.demographics.givenName.trim() === '') {
      found.push({ id: 'givenName', message: 'Employee given name is required.' });
    }
    if (d.demographics.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Employee family name is required.' });
    }
    if (d.demographics.jobTitle.trim() === '') {
      found.push({ id: 'jobTitle', message: 'Job title is required.' });
    }
    if (d.demographics.department.trim() === '') {
      found.push({ id: 'department', message: 'Department is required.' });
    }
    if (d.demographics.startDate === '') {
      found.push({ id: 'startDate', message: 'Start date is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = calculateOnboardingGrade(assessment.data);
    goto(`/employee-onboarding-checklist/employee-onboarding-checklists/${id}/report`);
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
    {isNew ? 'New onboarding checklist' : `Onboarding checklist ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the completion status and overall risk are computed on submit.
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

  <Form novalidate label="Employee onboarding checklist" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Demographics />
    </div>
    <div class="contents" data-step="2">
      <Step2PreEmploymentChecks />
    </div>
    <div class="contents" data-step="3">
      <Step3OccupationalHealth />
    </div>
    <div class="contents" data-step="4">
      <Step4MandatoryTraining />
    </div>
    <div class="contents" data-step="5">
      <Step5ProfessionalRegistration />
    </div>
    <div class="contents" data-step="6">
      <Step6ITSystemsAccess />
    </div>
    <div class="contents" data-step="7">
      <Step7UniformIDBadge />
    </div>
    <div class="contents" data-step="8">
      <Step8InductionProgramme />
    </div>
    <div class="contents" data-step="9">
      <Step9ProbationSupervision />
    </div>
    <div class="contents" data-step="10">
      <Step10SignOffCompliance />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute status &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
