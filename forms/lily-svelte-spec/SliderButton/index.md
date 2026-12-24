# SliderButton

A button with a slider that the user needs to slide to confirm.

## Canonical documentation

See [components/slider-button/index.md](../../../components/slider-button/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import SliderButton from "./SliderButton.svelte";
  let confirmed = $state(false);
  function confirm() {
    confirmed = true;
  }
</script>

<SliderButton
  label="Confirm booking"
  disabled={confirmed}
  onconfirm={confirm}
>
  Confirm booking
</SliderButton>
<details>
  <summary>Confirm without dragging</summary>
  <button
    type="button"
    disabled={confirmed}
    onclick={confirm}>Confirm booking</button
  >
</details>
```

## Confirming and cancelling

Press within the first 10% of the button, then release within the last 10%. The start is on the right in a right-to-left layout. Moving to the end only previews 100%. Moving back, releasing outside the button, losing capture, or pressing Escape cancels the drag. A tap alone does nothing.

Use `aria-valuenow` to draw the thumb. Leave room for it at both ends. In your stylesheet, use `touch-action: pan-y` on the button to allow horizontal touch gestures while preserving vertical scrolling. Provide an alternative such as the two-step confirmation above for people who cannot drag or use a keyboard.

Arrow Up and Arrow Down move by `step` percentage points, which defaults to 10. The horizontal arrows follow the writing direction. Home and Escape return to zero. End, Enter and Space confirm immediately. Holding a key does not repeat the action. Both `disabled` and `aria-disabled="true"` cancel a partial move and block confirmation. Use `aria-disabled` to keep the button in the tab order while unavailable.

In a right-to-left layout, drag from right to left. Releasing outside the button or losing pointer capture cancels the gesture.

Use `onconfirm` for the action. A native click can also follow an incomplete drag. Calling `preventDefault()` in `onkeydown` or `onpointerup` cancels that activation.

## Files

- `SliderButton.svelte` — Svelte 5 implementation using runes
- `SliderButton.test.ts` — vitest + @testing-library/svelte tests
- `SliderButton.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
