# SharePage

A component for sharing the page on social media.

## Canonical documentation

See [components/share-page/index.md](../../../components/share-page/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Give the group a name identifying the page. Supply the links for the sharing options your application supports.

```svelte
<script lang="ts">
  import SharePage from "./SharePage.svelte";
</script>

<SharePage label="Share the library guide">
  <a href="mailto:?body=https%3A%2F%2Fexample.org%2Fguide">Share by email</a>
  <a href="sms:?body=https%3A%2F%2Fexample.org%2Fguide">Share by text message</a>
</SharePage>
```

## Files

- `SharePage.svelte` — Svelte 5 implementation using runes
- `SharePage.test.ts` — vitest + @testing-library/svelte tests
- `SharePage.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
