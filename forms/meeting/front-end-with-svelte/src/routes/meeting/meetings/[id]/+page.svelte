<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { meeting } from '#lib/stores/meeting.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { validateMeeting } from '#lib/engine/meeting-validator.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleMeetings } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Organizer from '#lib/components/steps/Step1Organizer.svelte';
  import Step2TitlePurpose from '#lib/components/steps/Step2TitlePurpose.svelte';
  import Step3Invitation from '#lib/components/steps/Step3Invitation.svelte';
  import Step4Agenda from '#lib/components/steps/Step4Agenda.svelte';
  import Step5Participants from '#lib/components/steps/Step5Participants.svelte';
  import Step6Resources from '#lib/components/steps/Step6Resources.svelte';
  import Step7Recurrence from '#lib/components/steps/Step7Recurrence.svelte';
  import Step8Summary from '#lib/components/steps/Step8Summary.svelte';
  import Step9Results from '#lib/components/steps/Step9Results.svelte';
  import Step10SignOff from '#lib/components/steps/Step10SignOff.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample meeting (existing id) or a
  // blank draft (new).
  $effect(() => {
    const seed = sampleMeetings.find((s) => s.id === id)?.data;
    if (meeting.id !== id) {
      meeting.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = meeting.data;
    const found: { id: string; message: string }[] = [];
    if (d.meta.title.trim() === '') {
      found.push({ id: 'title', message: 'Meeting title is required.' });
    }
    if ((d.summary.summary ?? '').length > 250) {
      found.push({ id: 'summary', message: 'Summary must be 250 characters or fewer.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    meeting.result = validateMeeting(meeting.data);
    goto(`/meeting/meetings/${id}/report`);
  }

  function startOver() {
    const seed = sampleMeetings.find((s) => s.id === id)?.data;
    meeting.reset();
    meeting.loadForId(id, seed);
    errors = [];
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New meeting record' : `Meeting ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the ten sections; the validation report and overall health are computed on submit.
  </p>
  <FormProgress
    label="Meeting sections"
    steps={steps.map((step) => ({
      number: step.number,
      name: step.shortTitle,
      title: step.title
    }))}
    data={meeting.data}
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

  <RestoreBanner show={meeting.hadDraftAtLoad} onDiscard={startOver} />

  <Form novalidate label="Meeting record" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Organizer />
    </div>
    <div class="contents" data-step="2">
      <Step2TitlePurpose />
    </div>
    <div class="contents" data-step="3">
      <Step3Invitation />
    </div>
    <div class="contents" data-step="4">
      <Step4Agenda />
    </div>
    <div class="contents" data-step="5">
      <Step5Participants />
    </div>
    <div class="contents" data-step="6">
      <Step6Resources />
    </div>
    <div class="contents" data-step="7">
      <Step7Recurrence />
    </div>
    <div class="contents" data-step="8">
      <Step8Summary />
    </div>
    <div class="contents" data-step="9">
      <Step9Results />
    </div>
    <div class="contents" data-step="10">
      <Step10SignOff />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Validate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
