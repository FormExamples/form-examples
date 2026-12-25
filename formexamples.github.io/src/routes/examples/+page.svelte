<script lang="ts">
  import { REPO_URL } from '#lib/site.js';
  import ExampleCard from '#lib/components/ExampleCard.svelte';
  import { examples } from '#lib/data/examples.generated.js';

  let query = $state('');

  let filtered = $derived(
    query.trim() === ''
      ? examples
      : examples.filter((e) => {
          const q = query.trim().toLowerCase();
          return (
            e.title.toLowerCase().includes(q) ||
            e.slug.toLowerCase().includes(q) ||
            e.personas.some((p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q))
          );
        })
  );

  const totalPersonas = examples.reduce((sum, e) => sum + e.personas.length, 0);
</script>

<h1 class="text-3xl font-semibold tracking-tight">Examples</h1>
<p class="mt-2 text-muted">
  Explore {totalPersonas} worked examples across {examples.length} forms. Open a form’s
  <code>personas.json</code> to compare the answers in <code>state</code> with the expected
  result in <code>expected</code>. Run <code>bin/test-personas</code> to check those results
  against the scoring engines.
</p>
<p class="mt-2 text-muted">
  These checks show how the software behaves. See the
  <a href={`${REPO_URL}/blob/main/docs/clinical-review.md`} class="text-primary underline">open questions for clinical review</a>.
</p>

<input
  type="search"
  bind:value={query}
  placeholder="Filter by form, slug, or scenario…"
  class="mt-6 w-full max-w-md rounded-md border border-base-300 bg-transparent px-3 py-2 text-sm placeholder:text-muted focus:border-primary focus:outline-none"
  aria-label="Filter examples"
/>
<p class="mt-2 text-xs text-muted">{filtered.length} of {examples.length} forms shown</p>

<div class="mt-6 grid gap-4 sm:grid-cols-2">
  {#each filtered as example}
    <ExampleCard {example} />
  {/each}
</div>

{#if filtered.length === 0}
  <p class="mt-8 text-muted">No forms match "{query}".</p>
{/if}
