# Event

An event component that contains other event-related information.

## Canonical documentation

See [components/event/index.md](../../../components/event/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import Event from "./Event.svelte";
</script>

<Event label="Open day"
  ><h2>Open day</h2>
  <time datetime="2027-06-08">8 June 2027</time></Event
>
```

## Files

- `Event.svelte` — Svelte 5 implementation using runes
- `Event.test.ts` — vitest + @testing-library/svelte tests
- `Event.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
