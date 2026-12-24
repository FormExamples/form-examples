# Tile

A grouping container that presents related content in a structured format, often as a single clickable area.

## Canonical documentation

See [components/tile/index.md](../../../components/tile/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Use the tile to group related content. Put the action on a link or button inside the tile.

```svelte
<script lang="ts">
  import Tile from "./Tile.svelte";
</script>

<Tile label="Orders"
  ><p>Two orders are ready for collection.</p>
  <a href="/orders">View orders</a></Tile
>
```

## Files

- `Tile.svelte` — Svelte 5 implementation using runes
- `Tile.test.ts` — vitest + @testing-library/svelte tests
- `Tile.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
