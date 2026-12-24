# Loading

A loading indicator, such as text, or image, or animation.

## Canonical documentation

See [components/loading/index.md](../../../components/loading/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Keep the live region mounted and change its text as loading finishes. The default `live` setting is `polite`. Use `atomic` to request the whole message on each update.

```svelte
<script lang="ts">
  import Loading from "./Loading.svelte";
  let pending = $state(true);
</script>

<Loading atomic>{pending ? "Loading projects" : "Projects loaded"}</Loading><button
  type="button"
  onclick={() => (pending = false)}
  disabled={!pending}>Finish loading</button
>
```

## Files

- `Loading.svelte` — Svelte 5 implementation using runes
- `Loading.test.ts` — vitest + @testing-library/svelte tests
- `Loading.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
