# SuperBanner

A super-banner communicates a high-priority state that affects an entire app, experience, process, or system.

## Canonical documentation

See [components/super-banner/index.md](../../../components/super-banner/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import SuperBanner from "./SuperBanner.svelte";
</script>

<SuperBanner label="Connection lost">Reconnect to save your changes.</SuperBanner>
```

## Files

- `SuperBanner.svelte` — Svelte 5 implementation using runes
- `SuperBanner.test.ts` — vitest + @testing-library/svelte tests
- `SuperBanner.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
