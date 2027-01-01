<script lang="ts">
  // FormProgress — how much of a single-page form is answered, in all and by section.
  // Copied from etc/svelte-form-progress/ by bin/svelte-form-progress: change it there.
  //
  // It counts the questions on the page, so a question that an answer reveals or
  // removes is counted as it comes and goes. A section is the part of the form
  // marked `data-step`; one that is not on the page is left out of the list.
  import { tick, untrack } from 'svelte';
  import Progress from '@lilydesignsystem/svelte-headless/Progress';
  import StepList from '@lilydesignsystem/svelte-headless/StepList';
  import StepListItem from '@lilydesignsystem/svelte-headless/StepListItem';

  interface Step {
    number: number;
    name: string;
    title: string;
  }
  interface Count {
    answered: number;
    total: number;
  }
  type Status = 'waiting' | 'in-progress' | 'finished';

  let { label, steps, data }: { label: string; steps: Step[]; data: unknown } = $props();

  const WORDS = { waiting: 'not started', 'in-progress': 'started', finished: 'complete' };
  const NOT_QUESTIONS = ['hidden', 'submit', 'reset', 'button', 'file'];

  let root = $state<HTMLElement>();
  let overall = $state.raw<Count>({ answered: 0, total: 0 });
  let sections = $state.raw<[number, Status][]>([]);
  let recount: (() => void) | undefined;

  /** The sections on the page, each with its state; all of them until the page is read. */
  const items = $derived.by(() => {
    const states: Record<number, Status> = Object.fromEntries(sections);
    return steps
      .filter((step) => sections.length === 0 || step.number in states)
      .map((step) => ({ ...step, status: states[step.number] ?? ('waiting' as Status) }));
  });
  const current = $derived(items.findIndex((step) => step.status !== 'finished'));

  /** The questions in part of the page, and how many of them have an answer. */
  function count(part: Element): Count {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- a local tally
    const questions = new Map<unknown, boolean>();
    const controls = part.querySelectorAll<HTMLInputElement>(
      'input, select, textarea, button[role="radio"]'
    );
    for (const control of controls) {
      // The fields that only compose a new entry for a list are not answers.
      if (control.disabled || control.readOnly || control.closest('[data-entry]')) continue;
      // A list with nothing to choose from asks nothing yet.
      if (control instanceof HTMLSelectElement) {
        if (![...control.options].some((option) => option.value !== '')) continue;
      }
      let question: unknown = control;
      let answered: boolean;
      if (control.getAttribute('role') === 'radio' && control.tagName === 'BUTTON') {
        question = control.closest('[role="radiogroup"]') ?? control;
        answered = control.getAttribute('aria-checked') === 'true';
      } else if (NOT_QUESTIONS.includes(control.type)) {
        continue;
      } else if (control.type === 'radio' || control.type === 'checkbox') {
        question = control.name || control;
        answered = control.checked;
      } else {
        answered = control.value !== '';
      }
      questions.set(question, answered || questions.get(question) === true);
    }
    return {
      answered: [...questions.values()].filter(Boolean).length,
      total: questions.size
    };
  }

  /** A list of records counts for its section, though an empty one may be the answer. */
  function statusOf(part: Element): Status {
    const { answered, total } = count(part);
    const lists = [...part.querySelectorAll('.record-list, [data-records]')];
    const filled = lists.filter((list) => list.querySelector('li')).length;
    if (answered === total && (total > 0 || filled === lists.length)) return 'finished';
    return answered > 0 || filled > 0 ? 'in-progress' : 'waiting';
  }

  $effect(() => {
    const page = root?.closest('main');
    if (!page) return;
    let last = '';
    const update = () => {
      const form = page.querySelector('form');
      if (!form) return;
      const all = count(form);
      const parts = [...form.querySelectorAll('[data-step]')].map((part): [number, Status] => [
        Number(part.getAttribute('data-step')),
        statusOf(part)
      ]);
      const next = JSON.stringify([all, parts]);
      if (next === last) return;
      last = next;
      overall = all;
      sections = parts;
    };
    // After the event's own handlers have changed the page.
    const later = () => queueMicrotask(update);
    const events = ['input', 'change', 'click'];
    for (const event of events) page.addEventListener(event, later);
    const observer = new MutationObserver(update);
    observer.observe(page, {
      subtree: true,
      childList: true,
      attributeFilter: ['aria-checked', 'disabled', 'readonly']
    });
    recount = update;
    untrack(update);
    return () => {
      for (const event of events) page.removeEventListener(event, later);
      observer.disconnect();
      recount = undefined;
    };
  });

  // Answers also change with no event: a restored draft, a sample, "Start over".
  $effect(() => {
    JSON.stringify(data);
    void tick().then(() => recount?.());
  });
</script>

<div bind:this={root}>
  <Progress {label} value={overall.answered} max={overall.total || 1} />
  <p class="hint">{overall.answered} of {overall.total} questions answered</p>
  <StepList {label} current={current < 0 ? items.length : current}>
    {#each items as step, index (step.number)}
      <StepListItem
        status={step.status}
        label={`${step.title}: ${WORDS[step.status]}`}
        current={index === current}
        aria-current={index === current ? 'step' : undefined}
      >
        {step.name}<span class="sr-only"> ({WORDS[step.status]})</span>
      </StepListItem>
    {/each}
  </StepList>
</div>
