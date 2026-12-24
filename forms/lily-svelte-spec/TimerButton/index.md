# TimerButton

A button with a timer that will automatically click after a given amount of time.

## Canonical documentation

See [components/timer-button/index.md](../../../components/timer-button/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Countdown behavior

Each mounted button activates once. A click, Enter or Space completes the action immediately and cancels the countdown. An update to the action callback keeps the original deadline.

Both `disabled` and `aria-disabled="true"` block manual activation and stop the timer. A disabled fieldset also stops the timer. Cancelling a click leaves the deadline in place. Use `aria-disabled` to keep the button focusable. Enabling it again or changing the duration starts the full duration, unless the action already ran. Mount a new button for another action. A zero duration activates on the next timer task. A negative or non-finite duration leaves manual activation available without scheduling an action.

The button exposes whole seconds left in `data-remaining-seconds`, rounded up. The attribute reaches zero on activation. Supply the visible content and a matching accessible label. The `live` and `atomic` props control announcements of changes to the content. Give people a way to cancel or extend timed actions.

## Svelte usage

```svelte
<script lang="ts">
  import TimerButton from "./TimerButton.svelte";
  let { onContinue }: { onContinue: () => void } = $props();
</script>

<TimerButton
  label="Continue"
  duration={10}
  onclick={onContinue}>Continue</TimerButton
>
```

## Files

- `TimerButton.svelte` — Svelte 5 implementation using runes
- `TimerButton.test.ts` — vitest + @testing-library/svelte tests
- `TimerButton.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
