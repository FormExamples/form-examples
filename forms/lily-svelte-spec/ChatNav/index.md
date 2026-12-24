# ChatNav

A navigation container for chat information.

## Canonical documentation

See [components/chat-nav/index.md](../../../components/chat-nav/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Name the navigation landmark and use links for the available conversations. Mark the current conversation with `aria-current="page"`.

```svelte
<script lang="ts">
  import ChatNav from "./ChatNav.svelte";
</script>

<ChatNav label="Conversations">
  <ul>
    <li>
      <a
        href="/chats/library"
        aria-current="page">Library hours</a
      >
    </li>
    <li><a href="/chats/reservations">Reservations</a></li>
  </ul>
</ChatNav>
```

## Files

- `ChatNav.svelte` — Svelte 5 implementation using runes
- `ChatNav.test.ts` — vitest + @testing-library/svelte tests
- `ChatNav.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
