# ChatList

An ordered list of chat list item components.

## Canonical documentation

See [components/chat-list/index.md](../../../components/chat-list/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Keep the messages in reading order. Set `current` on the message being reviewed.

```svelte
<script lang="ts">
  import ChatList from "./ChatList.svelte";
  import ChatListItem from "../ChatListItem/ChatListItem.svelte";
</script>

<ChatList label="Delivery conversation"
  ><ChatListItem>Sam asked when the parcel will arrive.</ChatListItem><ChatListItem current
    >Jo confirmed delivery on Friday.</ChatListItem
  ></ChatList
>
```

## Files

- `ChatList.svelte` — Svelte 5 implementation using runes
- `ChatList.test.ts` — vitest + @testing-library/svelte tests
- `ChatList.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
