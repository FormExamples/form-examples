<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { store } from '#lib/stores/card.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateWaitingTimeStatus } from '#lib/engine/composite-grader.js';
  import { STEPS } from '#lib/config/steps.js';
  import { sampleCards } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Practitioner from '#lib/components/steps/Step1Practitioner.svelte';
  import Step2Patient from '#lib/components/steps/Step2Patient.svelte';
  import Step3Referral from '#lib/components/steps/Step3Referral.svelte';
  import Step4WaitingList from '#lib/components/steps/Step4WaitingList.svelte';
  import Step5Appointment from '#lib/components/steps/Step5Appointment.svelte';
  import Step6Communication from '#lib/components/steps/Step6Communication.svelte';
  import Step7Signoff from '#lib/components/steps/Step7Signoff.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample card (existing id) or a blank
  // draft (new).
  $effect(() => {
    const seed = sampleCards.find((s) => s.id === id)?.data;
    if (store.id !== id) {
      store.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = store.data;
    const found: { id: string; message: string }[] = [];
    if (d.patient.name.trim() === '') {
      found.push({ id: 'patient-name', message: 'Patient name is required.' });
    }
    if (d.waitingList.clinicalPriority === '') {
      found.push({
        id: 'waiting-clinical-priority',
        message: 'Clinical priority is required to compute the Waiting Time Status.'
      });
    }
    if (d.waitingList.rttClockStartDate === null) {
      found.push({
        id: 'waiting-rtt-clock-start',
        message: 'RTT clock-start date is required to compute the Waiting Time Status.'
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
    store.result = calculateWaitingTimeStatus(store.data);
    goto(
      `/physical-medicine-and-rehabilitation-waiting-list-card/physical-medicine-and-rehabilitation-waiting-list-cards/${id}/report`
    );
  }

  function startOver() {
    const seed = sampleCards.find((s) => s.id === id)?.data;
    store.reset();
    store.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New waiting list card' : `Waiting list card ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the seven sections; the Waiting Time Status and flagged issues are computed on submit.
  </p>
  <FormProgress
    label="Card sections"
    steps={STEPS.map((step) => ({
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

  <Form novalidate label="Waiting list card" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Practitioner />
    </div>
    <div class="contents" data-step="2">
      <Step2Patient />
    </div>
    <div class="contents" data-step="3">
      <Step3Referral />
    </div>
    <div class="contents" data-step="4">
      <Step4WaitingList />
    </div>
    <div class="contents" data-step="5">
      <Step5Appointment />
    </div>
    <div class="contents" data-step="6">
      <Step6Communication />
    </div>
    <div class="contents" data-step="7">
      <Step7Signoff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Compute status &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
