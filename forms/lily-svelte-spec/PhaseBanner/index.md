# PhaseBanner

A banner showing service development phase and inviting feedback.

## Canonical documentation

See [components/phase-banner/index.md](../../../components/phase-banner/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import PhaseBanner from "./PhaseBanner.svelte";
</script>

<PhaseBanner label="Service phase">Beta. Tell us how we can improve this service.</PhaseBanner>
```

## Files

- `PhaseBanner.svelte` — Svelte 5 implementation using runes
- `PhaseBanner.test.ts` — vitest + @testing-library/svelte tests
- `PhaseBanner.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
