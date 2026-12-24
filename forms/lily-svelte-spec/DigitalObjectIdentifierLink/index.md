# DigitalObjectIdentifierLink

A permanent hyperlink for a Digital Object Identifier (DOI) to an electronic source.

## Canonical documentation

See [components/digital-object-identifier-link/index.md](../../../components/digital-object-identifier-link/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Pass the bare identifier in `doi`. Supply a title for the link text or omit the children to show the identifier itself.

```svelte
<script lang="ts">
  import DigitalObjectIdentifierLink from "./DigitalObjectIdentifierLink.svelte";
</script>

<p>
  Read the <DigitalObjectIdentifierLink doi="10.1000/182">DOI Handbook</DigitalObjectIdentifierLink
  >.
</p>
<p>Identifier <DigitalObjectIdentifierLink doi="10.1000/182" /></p>
```

## Files

- `DigitalObjectIdentifierLink.svelte` — Svelte 5 implementation using runes
- `DigitalObjectIdentifierLink.test.ts` — vitest + @testing-library/svelte tests
- `DigitalObjectIdentifierLink.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
