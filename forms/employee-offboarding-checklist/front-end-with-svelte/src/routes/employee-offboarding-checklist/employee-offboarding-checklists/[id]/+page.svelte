<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateChecklist } from '#lib/engine/checklist-validator.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1EmployeeDetails from '#lib/components/steps/Step1EmployeeDetails.svelte';
  import Step2ExitInterview from '#lib/components/steps/Step2ExitInterview.svelte';
  import Step3KnowledgeTransfer from '#lib/components/steps/Step3KnowledgeTransfer.svelte';
  import Step4EquipmentReturn from '#lib/components/steps/Step4EquipmentReturn.svelte';
  import Step5AccessRevocation from '#lib/components/steps/Step5AccessRevocation.svelte';
  import Step6FinalPayrollBenefits from '#lib/components/steps/Step6FinalPayrollBenefits.svelte';
  import Step7ReferencesRecommendations from '#lib/components/steps/Step7ReferencesRecommendations.svelte';
  import Step8NonDisclosurePostEmployment from '#lib/components/steps/Step8NonDisclosurePostEmployment.svelte';
  import Step9ForwardingDetails from '#lib/components/steps/Step9ForwardingDetails.svelte';
  import Step10Signoff from '#lib/components/steps/Step10Signoff.svelte';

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
    if (d.employeeDetails.givenName.trim() === '') {
      found.push({ id: 'givenName', message: 'Employee given name is required.' });
    }
    if (d.employeeDetails.familyName.trim() === '') {
      found.push({ id: 'familyName', message: 'Employee family name is required.' });
    }
    if (d.employeeDetails.lastWorkingDay === '') {
      found.push({ id: 'lastWorkingDay', message: 'Last working day is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    assessment.result = validateChecklist(assessment.data);
    goto(`/employee-offboarding-checklist/employee-offboarding-checklists/${id}/report`);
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
    {isNew ? 'New offboarding checklist' : `Offboarding checklist ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the completeness outcome and flags are computed on submit.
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

  <Form novalidate label="Offboarding checklist" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1EmployeeDetails />
    </div>
    <div class="contents" data-step="2">
      <Step2ExitInterview />
    </div>
    <div class="contents" data-step="3">
      <Step3KnowledgeTransfer />
    </div>
    <div class="contents" data-step="4">
      <Step4EquipmentReturn />
    </div>
    <div class="contents" data-step="5">
      <Step5AccessRevocation />
    </div>
    <div class="contents" data-step="6">
      <Step6FinalPayrollBenefits />
    </div>
    <div class="contents" data-step="7">
      <Step7ReferencesRecommendations />
    </div>
    <div class="contents" data-step="8">
      <Step8NonDisclosurePostEmployment />
    </div>
    <div class="contents" data-step="9">
      <Step9ForwardingDetails />
    </div>
    <div class="contents" data-step="10">
      <Step10Signoff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
