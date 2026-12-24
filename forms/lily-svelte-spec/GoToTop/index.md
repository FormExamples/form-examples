# GoToTop

A link that returns users to the top of a long page.

## Canonical documentation

See [components/go-to-top/index.md](../../../components/go-to-top/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Give the destination the ID `top` or pass an `href` that matches its ID. Include the visible link text in the accessible name.

```svelte
<script lang="ts">
  import GoToTop from "./GoToTop.svelte";
</script>

<h2
  id="top"
  tabindex="-1"
>
  Library guide
</h2>
<p>End of the guide</p>
<GoToTop label="Back to top">Back to top</GoToTop>
```

## Files

- `GoToTop.svelte` — Svelte 5 implementation using runes
- `GoToTop.test.ts` — vitest + @testing-library/svelte tests
- `GoToTop.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
