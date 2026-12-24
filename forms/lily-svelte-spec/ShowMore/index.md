# ShowMore

Clamp long content behind a show more / show less toggle.

## Canonical documentation

See [components/show-more/index.md](../../../components/show-more/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

Supply labels for both states. The application styles `.show-more-content[data-expanded="false"]` to shorten the preview visually. All text remains accessible. Use `aria-disabled` to keep the button focusable while locking its current state.

```svelte
<script lang="ts">
  import ShowMore from "./ShowMore.svelte";
  let expanded = $state(false);
  let locked = $state(true);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={locked}
  /> Lock preview</label
>
<ShowMore
  moreLabel="Show full description"
  lessLabel="Show less"
  bind:expanded
  aria-disabled={locked}
>
  <p>The route follows a canal past the old mill before crossing the footbridge to the station.</p>
</ShowMore>
```

Call `preventDefault()` in `onclickcapture` to keep the current state for a single activation.

## Files

- `ShowMore.svelte` — Svelte 5 implementation using runes
- `ShowMore.test.ts` — vitest + @testing-library/svelte tests
- `ShowMore.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
