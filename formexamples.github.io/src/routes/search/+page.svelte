<script lang="ts">
  import { browser } from '$app/env';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { DEFAULT_LOCALE, LOCALE_OPTIONS, LOCALE_STORAGE_KEY } from '#lib/config/locales.js';

  type SearchEntry = {
    k: 'p' | 'c' | 'f';
    t: string;
    u: string;
    s?: string;
    d: string;
    w?: string;
  };

  function readQueryFromUrl(url: { search: string; searchParams: { get(name: string): string | null } }): string {
    const q = url.searchParams.get('q');
    if (q !== null) return q;
    const raw = url.search.startsWith('?') ? url.search.slice(1) : url.search;
    if (raw && !raw.includes('=')) {
      try {
        return decodeURIComponent(raw.replace(/\+/g, ' '));
      } catch {
        return raw;
      }
    }
    return '';
  }

  let input = $state('');
  let entries = $state<SearchEntry[]>([]);
  let loadedLocale = $state<string | null>(null);
  let loadError = $state<string | null>(null);
  let loading = $state(false);

  const activeQuery = $derived(browser ? readQueryFromUrl(page.url).trim() : '');

  $effect(() => {
    input = activeQuery;
  });

  async function ensureIndexLoaded() {
    if (!browser) return;
    let locale = DEFAULT_LOCALE;
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && LOCALE_OPTIONS.some((o) => o.value === saved)) {
        locale = saved;
      }
    } catch {
      // ignore storage errors
    }
    if (loadedLocale === locale && entries.length > 0) return;

    loading = true;
    loadError = null;
    try {
      let res = await fetch(`/search/index.${locale}.json`);
      if (!res.ok && locale !== DEFAULT_LOCALE) {
        locale = DEFAULT_LOCALE;
        res = await fetch(`/search/index.${DEFAULT_LOCALE}.json`);
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      entries = (await res.json()) as SearchEntry[];
      loadedLocale = locale;
    } catch (err) {
      loadError = err instanceof Error ? err.message : 'Unable to load search index';
    } finally {
      loading = false;
    }
  }

  $effect(() => {
    void ensureIndexLoaded();
  });

  function score(entry: SearchEntry, q: string): number {
    const title = entry.t.toLowerCase();
    const slug = (entry.s ?? '').toLowerCase();
    const desc = entry.d.toLowerCase();
    const kw = (entry.w ?? '').toLowerCase();
    if (title === q || slug === q) return 100;
    if (title.startsWith(q) || slug.startsWith(q)) return 80;
    if (title.includes(q)) return 60;
    if (slug.includes(q)) return 50;
    if (kw.includes(q)) return 35;
    if (desc.includes(q)) return 20;
    return 0;
  }

  const results = $derived.by(() => {
    const q = activeQuery.toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    const ranked: { entry: SearchEntry; s: number }[] = [];
    for (const entry of entries) {
      const hay = `${entry.t} ${entry.s ?? ''} ${entry.d} ${entry.w ?? ''}`.toLowerCase();
      if (!tokens.every((tok) => hay.includes(tok))) continue;
      ranked.push({ entry, s: score(entry, q) || 10 });
    }
    ranked.sort((a, b) => b.s - a.s || a.entry.t.localeCompare(b.entry.t));
    return ranked.map((r) => r.entry);
  });

  function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    const trimmed = input.trim();
    const href = trimmed ? `/search/?q=${encodeURIComponent(trimmed)}` : '/search/';
    void goto(href, { replaceState: false });
  }

  function kindLabel(k: SearchEntry['k']): string {
    if (k === 'f') return 'Form';
    if (k === 'c') return 'Category';
    return 'Guide';
  }
</script>

<h1 class="text-3xl font-semibold tracking-tight">Search</h1>
<p class="mt-2 text-muted">
  Search forms, worked examples, categories, and guides using the per-locale static index.
</p>

<form class="mt-6 flex max-w-xl gap-2" onsubmit={handleSubmit} role="search">
  <label class="sr-only" for="site-search-input">Search FormExamples</label>
  <input
    id="site-search-input"
    type="search"
    bind:value={input}
    placeholder="Search forms, slugs, scenarios, or guides…"
    class="w-full rounded border border-current/30 bg-transparent px-3 py-2"
  />
  <button
    type="submit"
    class="rounded bg-primary px-4 py-2 font-medium text-primary-content hover:opacity-90"
  >
    Search
  </button>
</form>

{#if loading}
  <p class="mt-6 text-muted">Loading search index…</p>
{:else if loadError}
  <p class="mt-6 text-error">Could not load search index: {loadError}</p>
{:else if activeQuery}
  <p class="mt-6 text-sm text-muted" aria-live="polite">
    {results.length} result{results.length === 1 ? '' : 's'} for “{activeQuery}”
    {#if loadedLocale}<span class="ml-1">(locale: {loadedLocale})</span>{/if}
  </p>
  <ul class="mt-4 space-y-3">
    {#each results as item (item.k + ':' + item.u + ':' + item.t)}
      <li class="rounded border border-current/20 p-4">
        <div class="flex flex-wrap items-baseline gap-2">
          {#if item.u.startsWith('http')}
            <a class="font-medium" href={item.u} target="_blank" rel="noopener noreferrer">{item.t}</a>
          {:else if item.k === 'f'}
            <a class="font-medium" href={item.u} data-sveltekit-reload>{item.t}</a>
          {:else}
            <a class="font-medium" href={item.u}>{item.t}</a>
          {/if}
          <span class="rounded border border-current/20 px-1.5 py-0.5 text-xs text-muted">{kindLabel(item.k)}</span>
          {#if item.s}<span class="text-xs text-muted">{item.s}</span>{/if}
        </div>
        {#if item.d}<p class="mt-1 text-sm text-muted">{item.d}</p>{/if}
      </li>
    {:else}
      <li class="text-muted">No matches found for “{activeQuery}”.</li>
    {/each}
  </ul>
{:else}
  <p class="mt-6 text-sm text-muted">
    Enter a term above — for example <code>cardiology</code>, <code>qrisk3</code>, <code>fhir</code>, or <code>apgar</code>.
  </p>
{/if}
