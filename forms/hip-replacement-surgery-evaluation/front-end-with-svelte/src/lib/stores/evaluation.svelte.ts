import { browser } from '$app/env';
import type { GradingResult, HipReplacementSurgeryEvaluation } from '#lib/engine/types.js';
import { calculateHipEvaluation } from '#lib/engine/grader.js';
import { createDefaultEvaluation } from '#lib/engine/defaults.js';

/** localStorage draft key for a given evaluation id (defaults to `new`). */
function storageKey(id: string): string {
  return `hip-replacement-surgery-evaluation.front-end-with-svelte.${id || 'new'}.v1`;
}

/**
 * Reactive evaluation store, backed by localStorage.
 *
 * `data` is a `$state` rune, so binding a field in a step component updates
 * the derived grading result and the persisted draft. The draft survives a
 * reload, which matters for a multi-part orthopaedic clinic assessment.
 */
class EvaluationStore {
  data = $state<HipReplacementSurgeryEvaluation>(createDefaultEvaluation());
  id = $state<string>('new');
  submitted = $state<boolean>(false);

  /** The live grading result, recomputed whenever any field changes. */
  get result(): GradingResult {
    return calculateHipEvaluation(this.data);
  }

  /**
   * Load a draft for the given id, merging it over a fresh default.
   *
   * The section objects are mutated **in place** rather than reassigned. Step
   * components capture `evaluationStore.data` during their own init, which
   * happens before this runs from the page's `$effect`; replacing the object
   * would leave every `bind:value` writing to an orphaned copy, so nothing the
   * clinician typed would reach the engine.
   */
  load(id: string): void {
    this.id = id || 'new';
    this.submitted = false;
    const fresh = createDefaultEvaluation();

    if (browser) {
      try {
        const raw = readDemoStorage(storageKey(this.id));
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<HipReplacementSurgeryEvaluation>;
          // Merge stored values over a fresh shape so fields added in a later
          // version do not orphan an existing draft.
          for (const key of Object.keys(fresh) as Array<keyof HipReplacementSurgeryEvaluation>) {
            const stored = parsed[key];
            if (stored && typeof stored === 'object') {
              Object.assign(fresh[key] as object, stored);
            } else if (typeof stored === 'string' && key === 'status') {
              fresh.status = stored as HipReplacementSurgeryEvaluation['status'];
            }
          }
        }
      } catch {
        // Corrupt draft; fall through with the pristine default.
      }
    }

    this.assign(fresh);
  }

  /** Copy every section of `next` into the live state, preserving identity. */
  private assign(next: HipReplacementSurgeryEvaluation): void {
    this.data.status = next.status;
    for (const key of Object.keys(next) as Array<keyof HipReplacementSurgeryEvaluation>) {
      if (key === 'status') continue;
      Object.assign(this.data[key] as object, next[key] as object);
    }
  }

  /** Persist the current draft. */
  save(): void {
    if (!browser) return;
    try {
      writeDraft(storageKey(this.id), JSON.stringify(this.data));
    } catch {
      // Storage full or blocked; the in-memory draft is still usable.
    }
  }

  /** Clear the draft and start fresh. */
  reset(): void {
    this.assign(createDefaultEvaluation());
    this.submitted = false;
    if (!browser) return;
    try {
      clearDraft(storageKey(this.id));
    } catch {
      // Nothing to do.
    }
  }
}

export const evaluationStore = new EvaluationStore();

export { createDefaultEvaluation };

// Shared draft writer (bin/svelte-demo-in-memory).
// Keep public demo drafts (VITE_FORM_EXAMPLES_SITE=1) in memory only.
const demoMemoryDrafts: Record<string, string> = Object.create(null);
function readDemoStorage(key: string): string | null {
  if (!browser) return null;
  return import.meta.env.VITE_FORM_EXAMPLES_SITE === '1'
    ? (demoMemoryDrafts[key] ?? null)
    : localStorage.getItem(key);
}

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
