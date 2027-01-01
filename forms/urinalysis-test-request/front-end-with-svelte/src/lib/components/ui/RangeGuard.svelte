<script lang="ts">
  // Refuses to grade a number outside its own min/max, so a value typed in the
  // wrong unit is not scored as if it were real. Installed, and kept identical
  // across forms, by bin/form-number-range-guard.
  import { tick } from 'svelte';
  import { afterNavigate } from '$app/navigation';
  import { ErrorSummary } from '@lilydesignsystem/svelte-headless';

  let problems = $state<{ id: string; message: string }[]>([]);
  let box = $state<HTMLDivElement>();

  function describe(el: HTMLInputElement): string {
    const label = (el.labels?.[0]?.textContent || el.getAttribute('aria-label') || el.id)
      .trim()
      .replace(/\s+/g, ' ');
    const range =
      el.min !== '' && el.max !== ''
        ? `from ${el.min} to ${el.max}`
        : el.min !== ''
          ? `at least ${el.min}`
          : `at most ${el.max}`;
    return `${label}: ${el.value} is not accepted. Enter a number ${range}, and check its unit.`;
  }

  // In the capture phase, so that this runs before the form's own handler.
  async function check(event: Event) {
    const form = event.target as HTMLFormElement;
    const bad = [...form.querySelectorAll<HTMLInputElement>('input[type="number"]')].filter(
      (el) => !el.disabled && (el.validity.rangeUnderflow || el.validity.rangeOverflow)
    );
    problems = bad.map((el) => ({ id: el.id, message: describe(el) }));
    if (bad.length === 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    await tick();
    box?.scrollIntoView({ behavior: 'smooth' });
  }

  afterNavigate(() => {
    problems = [];
  });
</script>

<svelte:document onsubmitcapture={check} />

{#if problems.length > 0}
  <div bind:this={box} class="mx-auto max-w-4xl px-4 pt-4">
    <ErrorSummary title="Please fix the following before submitting">
      <ul>
        <!-- Keyed by position: two fields can carry the same label and value. -->
        {#each problems as problem, i (i)}
          <li><a href={`#${problem.id}`}>{problem.message}</a></li>
        {/each}
      </ul>
    </ErrorSummary>
  </div>
{/if}
