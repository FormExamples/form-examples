# ChatListItem

One chat list item component, typically containing one chat message component.

## Canonical documentation

See [components/chat-list-item/index.md](../../../components/chat-list-item/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Keep the messages in reading order. Set `current` on the message being reviewed.

```svelte
<script lang="ts">
  import ChatList from "../ChatList/ChatList.svelte";
  import ChatListItem from "./ChatListItem.svelte";
</script>

<ChatList label="Delivery conversation"
  ><ChatListItem>Sam asked when the parcel will arrive.</ChatListItem><ChatListItem current
    >Jo confirmed delivery on Friday.</ChatListItem
  ></ChatList
>
```

## Files

- `ChatListItem.svelte` — Svelte 5 implementation using runes
- `ChatListItem.test.ts` — vitest + @testing-library/svelte tests
- `ChatListItem.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
