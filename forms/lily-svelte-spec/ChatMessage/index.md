# ChatMessage

A chat message shows one chat conversation message entry and all its data, including the author avatar, author name, time, etc..

## Canonical documentation

See [components/chat-message/index.md](../../../components/chat-message/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import ChatMessage from "./ChatMessage.svelte";
</script>

<ChatMessage label="Message from Jo"><p>Can we meet at the library?</p></ChatMessage>
```

## Files

- `ChatMessage.svelte` — Svelte 5 implementation using runes
- `ChatMessage.test.ts` — vitest + @testing-library/svelte tests
- `ChatMessage.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
