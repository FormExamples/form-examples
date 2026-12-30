import { browser } from '$app/env';
import { emptyAdrFormData, type AdrFormData } from '#lib/types.js';
import { evaluateAdr } from '#lib/engine/adr-engine.js';
import type { AdrEvaluation } from '#lib/engine/types.js';

/** A blank ADR draft with every field at its unanswered default. */
export function createDefaultAdrFormData(): AdrFormData {
  return emptyAdrFormData();
}

/** localStorage draft key for a given ADR id (defaults to `new`). */
function storageKey(id: string): string {
  return `architecture-decision-record.front-end-with-svelte.${id || 'new'}.v1`;
}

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

// Shared record replacement (bin/svelte-autosave-restore-fix).
// Apply partial answers to fresh defaults, never to the previous record.
function replaceRecord(target: object, defaults: object, ...layers: (object | null | undefined)[]) {
  for (const layer of layers) {
    if (layer) deepAssign(defaults, layer, false);
  }
  deepAssign(target, defaults);
}

// Preserve bound section objects, replace arrays and retire omitted fields.
function deepAssign(target: object, source: object, replace = true) {
  const dest = target as Record<string, unknown>;
  if (replace) {
    for (const key of Object.keys(dest)) {
      if (!Object.hasOwn(source, key)) delete dest[key];
    }
  }
  for (const [key, value] of Object.entries(source)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    const current = dest[key];
    if (
      value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      current &&
      typeof current === 'object' &&
      !Array.isArray(current)
    ) {
      deepAssign(current, value, replace);
    } else {
      dest[key] = value;
    }
  }
}

/**
 * Svelte 5 reactive store for the Architecture Decision Record, with
 * localStorage persistence so an in-progress ADR survives a page reload.
 * Drafts are keyed by ADR id so each record edits independently.
 */
class AdrStore {
  data = $state<AdrFormData>(createDefaultAdrFormData());
  result = $state<AdrEvaluation | null>(null);
  /**
   * The id of the record currently loaded into the store (`new`
   * for a fresh draft). Starts as `''`, not `'new'`: the wizard
   * page only calls loadForId() when `store.id !== id`, so if this
   * defaulted to the literal string `'new'` the very first visit
   * to the (very common) `/new` route would never call
   * loadForId() at all -- any saved draft for `new` would be
   * silently ignored on every fresh page load. `''` never
   * collides with a real route id.
   */
  id = $state('');

  /**
   * True once a saved draft was found for the current id/store on
   * load -- read by RestoreBanner.svelte to tell the user their
   * progress was restored rather than silently repopulating fields
   * with no explanation. Mirrors the HTML front-end's
   * window.__FORM_STATE__.hadDraftAtLoad.
   */
  hadDraftAtLoad = $state(false);
  // True once loadForId() has run for the first time. Guards the
  // persistence effect below: without it, the effect's very first
  // (immediate) run persists the *blank* initial data before
  // loadForId() ever gets a chance to read a previously-saved draft
  // from localStorage -- silently clobbering it with blank data on
  // every fresh page load.
  #loaded = false;

  constructor() {
    if (browser) {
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
   * Load the ADR for `id` into the store. A saved draft for that id (in
   * localStorage) takes precedence; otherwise the `seed` ADR is used (e.g. a
   * sample for an existing id), falling back to a blank draft.
   *
   * The data is merged in place (nested object identities preserved) rather
   * than reassigned, so step components that captured a section reference stay
   * bound to live state.
   */
  loadForId(id: string, seed?: AdrFormData) {
    const key = id || 'new';
    this.id = key;
    this.result = null;

    const draft = readDraft(storageKey(this.id));
    this.hadDraftAtLoad = !!draft;
    this.#loaded = draft !== undefined;
    replaceRecord(this.data, createDefaultAdrFormData(), draft ?? seed);
    // A loaded draft may have zero positions; keep at least one editable row.
    if (this.data.positions.length === 0) this.addPosition();
  }

  reset() {
    this.#loaded = true;
    this.hadDraftAtLoad = false;
    replaceRecord(this.data, createDefaultAdrFormData());
    this.result = null;
    if (browser) {
      clearDraft(storageKey(this.id));
    }
  }

  /** Re-run the completeness/status engine over the current draft. */
  evaluate(): AdrEvaluation {
    this.result = evaluateAdr(this.data);
    return this.result;
  }

  /** Replace the entire draft with the given data (used by Markdown import). */
  replace(data: AdrFormData) {
    deepAssign(
      this.data as unknown as Record<string, unknown>,
      data as unknown as Record<string, unknown>
    );
    this.result = null;
  }

  addPosition() {
    this.data.positions.push({
      name: '',
      description: '',
      modelOrDiagramUrl: '',
      isChosen: false,
      pros: '',
      cons: ''
    });
  }

  removePosition(index: number) {
    this.data.positions.splice(index, 1);
    if (this.data.positions.length === 0) this.addPosition();
  }

  chooseExclusive(index: number) {
    for (let i = 0; i < this.data.positions.length; i++) {
      this.data.positions[i].isChosen = i === index;
    }
  }

  addNote(notedBy: string, body: string) {
    if (!body.trim()) return;
    this.data.notes.push({
      notedAt: new Date().toISOString(),
      notedBy,
      body
    });
  }

  removeNote(index: number) {
    this.data.notes.splice(index, 1);
  }
}

export const store = new AdrStore();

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
