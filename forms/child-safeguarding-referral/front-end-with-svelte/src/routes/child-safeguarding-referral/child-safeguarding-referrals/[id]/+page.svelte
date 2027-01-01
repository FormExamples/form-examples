<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { assessment } from '#lib/stores/assessment.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { calculateSafeguardingGrade } from '#lib/engine/child-safeguarding-grader.js';
  import { steps } from '#lib/config/steps.js';
  import { sampleAssessments } from '#lib/data/sample-reports.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button, ErrorSummary } from '@lilydesignsystem/svelte-headless';

  import Step1Referrer from '#lib/components/steps/Step1Referrer.svelte';
  import Step2Child from '#lib/components/steps/Step2Child.svelte';
  import Step3Family from '#lib/components/steps/Step3Family.svelte';
  import Step4Concern from '#lib/components/steps/Step4Concern.svelte';
  import Step5Category from '#lib/components/steps/Step5Category.svelte';
  import Step6Risk from '#lib/components/steps/Step6Risk.svelte';
  import Step7Consent from '#lib/components/steps/Step7Consent.svelte';
  import Step8Informed from '#lib/components/steps/Step8Informed.svelte';
  import Step9Action from '#lib/components/steps/Step9Action.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample referral (existing id) or a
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
    if (d.referrer.referrerName.trim() === '') {
      found.push({ id: 'referrer-referrerName', message: 'Referrer name is required.' });
    }
    if (d.referrer.referrerPhone.trim() === '' && d.referrer.referrerEmail.trim() === '') {
      found.push({
        id: 'referrer-referrerPhone',
        message: 'A referrer contact (phone or email) is required.'
      });
    }
    if (d.child.childName.trim() === '') {
      found.push({ id: 'child-childName', message: 'Child name is required.' });
    }
    if (d.concern.concernDescription.trim() === '') {
      found.push({
        id: 'concern-concernDescription',
        message: 'A description of the concern is required.'
      });
    }
    if (d.category.primaryCategory === '') {
      found.push({
        id: 'category-primaryCategory',
        message: 'A primary category of abuse is required.'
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
    assessment.result = calculateSafeguardingGrade(assessment.data);
    goto(`/child-safeguarding-referral/child-safeguarding-referrals/${id}/report`);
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
    {isNew ? 'New child safeguarding referral' : `Referral ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the nine sections; the completeness status, urgency, and flags are computed on submit.
  </p>
  <FormProgress
    label="Referral sections"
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

  <Form novalidate label="Child safeguarding referral" onsubmit={submit}>
    <div class="contents" data-step="1">
      <Step1Referrer />
    </div>
    <div class="contents" data-step="2">
      <Step2Child />
    </div>
    <div class="contents" data-step="3">
      <Step3Family />
    </div>
    <div class="contents" data-step="4">
      <Step4Concern />
    </div>
    <div class="contents" data-step="5">
      <Step5Category />
    </div>
    <div class="contents" data-step="6">
      <Step6Risk />
    </div>
    <div class="contents" data-step="7">
      <Step7Consent />
    </div>
    <div class="contents" data-step="8">
      <Step8Informed />
    </div>
    <div class="contents" data-step="9">
      <Step9Action />
    </div>

    <div class="button-group">
      <Button type="submit" data-variant="primary">Check referral &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
    </div>
  </Form>
</main>
