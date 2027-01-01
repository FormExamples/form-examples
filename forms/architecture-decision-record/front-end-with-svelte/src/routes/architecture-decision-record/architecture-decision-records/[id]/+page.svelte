<script lang="ts">
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { store } from '#lib/stores/adr.svelte.js';
  import FormProgress from '#lib/components/ui/FormProgress.svelte';
  import RestoreBanner from '#lib/components/ui/RestoreBanner.svelte';
  import { steps } from '#lib/config/steps.js';
  import { sampleAdrs } from '#lib/data/sample-reports.js';
  import { parseMarkdown } from '#lib/report/parse-markdown.js';

  import Form from '@lilydesignsystem/svelte-headless/Form';
  import { Button } from '@lilydesignsystem/svelte-headless';
  import ErrorSummary from '#lib/components/ui/ErrorSummary.svelte';

  import Step01 from '#lib/components/steps/Step01Author.svelte';
  import Step02 from '#lib/components/steps/Step02Organization.svelte';
  import Step03 from '#lib/components/steps/Step03Issue.svelte';
  import Step04 from '#lib/components/steps/Step04Decision.svelte';
  import Step05 from '#lib/components/steps/Step05StatusGroup.svelte';
  import Step06 from '#lib/components/steps/Step06Assumptions.svelte';
  import Step07 from '#lib/components/steps/Step07Constraints.svelte';
  import Step08 from '#lib/components/steps/Step08Positions.svelte';
  import Step09 from '#lib/components/steps/Step09Argument.svelte';
  import Step10 from '#lib/components/steps/Step10Implications.svelte';
  import Step11 from '#lib/components/steps/Step11RelatedDecisions.svelte';
  import Step12 from '#lib/components/steps/Step12RelatedRequirements.svelte';
  import Step13 from '#lib/components/steps/Step13RelatedArtifacts.svelte';
  import Step14 from '#lib/components/steps/Step14RelatedPrinciples.svelte';
  import Step15 from '#lib/components/steps/Step15Notes.svelte';
  import Step16 from '#lib/components/steps/Step16Summary.svelte';

  let errors = $state<{ id: string; message: string }[]>([]);

  const id = $derived(page.params.id ?? 'new');
  const isNew = $derived(id === 'new');

  // Hydrate the wizard whenever the route id changes: a saved draft for that id
  // wins, otherwise seed from the matching sample (existing id) or a blank draft.
  $effect(() => {
    const seed = sampleAdrs.find((s) => s.id === id)?.data;
    if (store.id !== id) {
      store.loadForId(id, seed);
      errors = [];
    }
  });

  function validate(): boolean {
    const d = store.data;
    const found: { id: string; message: string }[] = [];
    if (d.adr.title.trim() === '') {
      found.push({ id: 'adr-title', message: 'A title is required.' });
    }
    if (d.adr.decision.trim() === '') {
      found.push({ id: 'adr-decision', message: 'A decision statement is required.' });
    }
    if (d.author.name.trim() === '') {
      found.push({ id: 'author-name', message: 'An author name is required.' });
    }
    errors = found;
    return found.length === 0;
  }

  function submit() {
    if (!validate()) {
      document.querySelector('.error-summary')?.scrollIntoView({ behavior: 'smooth' });
      return;
    }
    store.evaluate();
    goto(`/architecture-decision-record/architecture-decision-records/${id}/report`);
  }

  function startOver() {
    const seed = sampleAdrs.find((s) => s.id === id)?.data;
    store.reset();
    store.loadForId(id, seed);
    errors = [];
  }

  async function onImport(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseMarkdown(text);
    if (!parsed.adr.title.trim()) {
      alert('Could not parse Markdown — no "# title" heading found.');
      input.value = '';
      return;
    }
    if (!confirm(`Replace the current draft with the contents of ${file.name}?`)) {
      input.value = '';
      return;
    }
    store.replace(parsed);
    input.value = '';
  }
</script>

<main class="mx-16 px-4 py-6">
  <h1 class="text-2xl font-bold text-base-content">
    {isNew ? 'New architecture decision record' : `Architecture decision record ${id}`}
  </h1>
  <p class="mt-1 text-sm text-base-content/70">
    Complete the sixteen sections of the Tyree &amp; Akerman template; completeness and flags are
    computed on submit, and the report renders a commit-ready Markdown ADR.
  </p>
  <FormProgress
    label="Record sections"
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

  <Form novalidate label="Architecture decision record" onsubmit={submit}>
    <div class="contents" data-step="01">
      <Step01 />
    </div>
    <div class="contents" data-step="02">
      <Step02 />
    </div>
    <div class="contents" data-step="03">
      <Step03 />
    </div>
    <div class="contents" data-step="04">
      <Step04 />
    </div>
    <div class="contents" data-step="05">
      <Step05 />
    </div>
    <div class="contents" data-step="06">
      <Step06 />
    </div>
    <div class="contents" data-step="07">
      <Step07 />
    </div>
    <div class="contents" data-step="08">
      <Step08 />
    </div>
    <div class="contents" data-step="09">
      <Step09 />
    </div>
    <div class="contents" data-step="10">
      <Step10 />
    </div>
    <div class="contents" data-step="11">
      <Step11 />
    </div>
    <div class="contents" data-step="12">
      <Step12 />
    </div>
    <div class="contents" data-step="13">
      <Step13 />
    </div>
    <div class="contents" data-step="14">
      <Step14 />
    </div>
    <div class="contents" data-step="15">
      <Step15 />
    </div>
    <div class="contents" data-step="16">
      <Step16 />
    </div>

    <div class="button-group mt-6 flex flex-wrap items-center gap-3">
      <Button type="submit" data-variant="primary">Evaluate &amp; view report</Button>
      <Button data-variant="danger" onclick={startOver}>Start over</Button>
      <label
        for="import-input"
        class="cursor-pointer rounded-md border border-base-300 bg-base-100 px-3 py-2 text-sm hover:bg-base-200"
      >
        Import .md
      </label>
      <input
        type="file"
        id="import-input"
        accept=".md,text/markdown,text/plain"
        class="hidden"
        onchange={onImport}
      />
    </div>
  </Form>
</main>
