# KbdShortcut

Show a multi-key keyboard shortcut as a row of key caps.

## Canonical documentation

See [components/kbd-shortcut/index.md](../../../components/kbd-shortcut/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Svelte usage

```svelte
<script lang="ts">
  import KbdShortcut from "./KbdShortcut.svelte";
</script>

<KbdShortcut
  keys={["Ctrl", "Z"]}
  label="Control Z"
/>
```

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```svelte
<script lang="ts">
  import KbdShortcut from "./KbdShortcut.svelte";
</script>

<KbdShortcut
  keys={["Ctrl", "Y"]}
  label="Control Y"
/> or
<KbdShortcut
  keys={["Ctrl", "Shift", "Z"]}
  label="Control Shift Z"
/>
```

## Files

- `KbdShortcut.svelte` — Svelte 5 implementation using runes
- `KbdShortcut.test.ts` — vitest + @testing-library/svelte tests
- `KbdShortcut.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
