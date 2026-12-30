import { browser } from '$app/env';
import { createDefaultRequest } from '#lib/engine/factory.js';
import type { CardiologyRequest, GradingResult } from '#lib/engine/types.js';

// Shared draft reader (bin/svelte-autosave-restore-fix).
// In the public demo (VITE_FORM_EXAMPLES_SITE=1), drafts stay in memory only.
// null means no saved record. undefined blocks autosave until explicit reset.
const demoMemoryDrafts: Record<string, string> = Object.create(null);
function readDraft(key: string): Record<string, unknown> | null | undefined {
  if (!browser) return null;
  try {
    const raw =
      import.meta.env.VITE_FORM_EXAMPLES_SITE === '1'
        ? (demoMemoryDrafts[key] ?? null)
        : localStorage.getItem(key);
    if (raw === null) return null;
    const value = JSON.parse(raw);
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {
    // Keep the original entry intact if storage or parsing fails.
  }
  window.alert('Could not read the saved draft. Autosave is paused. Start over to discard it.');
  return undefined;
}

/** localStorage draft key for a referral id. v2: sections as in the HTML form. */
function storageKey(id: string): string {
  return `cardiology-request.front-end-with-svelte.${id || 'new'}.v2`;
}

/** Copies the known sections of a saved or imported request onto `base`. */
function mergeRequest(base: CardiologyRequest, raw: Partial<CardiologyRequest>): CardiologyRequest {
  const out = JSON.parse(JSON.stringify(base)) as CardiologyRequest;
  for (const key of Object.keys(out) as (keyof CardiologyRequest)[]) {
    if (raw[key] && typeof raw[key] === 'object') Object.assign(out[key], raw[key]);
  }
  return out;
}

/**
 * Svelte 5 reactive store for the cardiology request, with localStorage
 * persistence so an in-progress referral survives a page reload.
 */
class RequestStore {
  data = $state<CardiologyRequest>(createDefaultRequest());
  result = $state<GradingResult | null>(null);
  currentStep = $state(1);
  /**
   * True once loadForId() has found and restored a saved draft for the
   * current id -- read by RestoreBanner.svelte to tell the user their
   * progress was restored rather than silently repopulating fields with
   * no explanation. Mirrors the HTML front-end's
   * window.__FORM_STATE__.hadDraftAtLoad.
   */
  hadDraftAtLoad = $state(false);
  /**
   * The id of the referral currently loaded into the store (`new` for a
   * fresh draft). Starts as `''`, not `'new'`: the wizard page only calls
   * loadForId() when `requestStore.id !== id`, so if this defaulted to the
   * literal string `'new'` the very first visit to the (very common)
   * `/new` route would never call loadForId() at all -- the saved-draft-
   * takes-precedence restore loadForId() documents would silently never
   * run for that route. `''` never collides with a real route id.
   */
  id = $state('');
  // True once loadForId() has run for the first time. Guards the
  // persistence effect below: without it, the effect's very first
  // (immediate) run persists the *blank* initial `data` before
  // loadForId() ever gets a chance to read a previously-saved draft from
  // localStorage -- silently clobbering it with blank data on every
  // fresh page load. Verified live (a filled field, reloaded, came back
  // empty; localStorage itself had already been overwritten) before
  // fixing, not assumed.
  #loaded = false;

  constructor() {
    if (browser) {
      // Persist on every change, keyed by the current referral id. Reads
      // `this.id`/`this.data` unconditionally (before the #loaded guard)
      // so both stay tracked dependencies even while the guard is
      // suppressing the actual write -- otherwise this effect would stop
      // re-running for their *later* changes too, once #loaded flips.
      $effect.root(() => {
        $effect(() => {
          const key = storageKey(this.id);
          const snapshot = JSON.stringify(this.data);
          if (!this.#loaded) return;
          writeDraft(key, snapshot);
        });
      });
    }
  }

  /**
   * Load the referral for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` request is used (e.g. a
   * sample referral for an existing id), falling back to a blank draft for `new`.
   */
  loadForId(id: string, seed?: CardiologyRequest) {
    const key = id || 'new';
    this.id = key;
    this.result = null;
    this.currentStep = 1;

    const draft = restoreNames(readDraft(storageKey(this.id)));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    const base = seed ?? createDefaultRequest();
    this.data = mergeRequest(base, draft ?? {});
  }

  reset() {
    this.#loaded = true;
    this.data = createDefaultRequest();
    this.result = null;
    this.currentStep = 1;
    this.hadDraftAtLoad = false;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  /**
   * Replace the current draft with an imported object, tolerating a
   * partial or foreign-shaped file the same way `loadForId`'s saved-draft
   * restore already does, and
   * resetting any derived/result state. Used by
   * `#lib/components/ui/FormDataTransfer.svelte`'s JSON import.
   */
  importData(raw: Record<string, unknown>) {
    this.data = mergeRequest(
      createDefaultRequest(),
      restoreNames(raw) as Partial<CardiologyRequest>
    );
    this.result = null;
    this.currentStep = 1;
  }
}

export const requestStore = new RequestStore();

// Browser name migration (bin/given-family-names).
function restoreNames<T>(value: T): T {
  if (!value || typeof value !== 'object') return value;
  const record = value as Record<string, unknown>;
  for (const [old, current] of [
    ['firstName', 'givenName'],
    ['lastName', 'familyName']
  ]) {
    if (!Object.hasOwn(record, old)) continue;
    if (!Object.hasOwn(record, current)) record[current] = record[old];
    delete record[old];
  }
  for (const child of Object.values(record)) restoreNames(child);
  return value;
}

// Shared draft writer (bin/svelte-demo-in-memory).
// Keep public demo drafts (VITE_FORM_EXAMPLES_SITE=1) in memory only.
function writeDraft(key: string, snapshot: string) {
  if (!browser) return;
  if (import.meta.env.VITE_FORM_EXAMPLES_SITE === '1') {
    demoMemoryDrafts[key] = snapshot;
  } else {
    localStorage.setItem(key, snapshot);
  }
}

function clearDraft(key: string) {
  if (!browser) return;
  delete demoMemoryDrafts[key];
  localStorage.removeItem(key);
}
