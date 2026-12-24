# DialGroup

A group of dial components.

## Canonical documentation

See [components/dial-group/index.md](../../../components/dial-group/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Name the set and each dial. Tab moves between dials. Arrow keys adjust only the focused dial.

```svelte
<script lang="ts">
  import DialGroup from "./DialGroup.svelte";
  import Dial from "../Dial/Dial.svelte";
  let volume = $state(30);
  let balance = $state(0);
</script>

<DialGroup label="Audio settings"
  ><span>Volume {volume}</span><Dial
    label="Volume"
    bind:value={volume}
    step={5}
  /><span>Balance {balance}</span><Dial
    label="Balance"
    min={-10}
    max={10}
    bind:value={balance}
  /></DialGroup
>
```

## Files

- `DialGroup.svelte` — Svelte 5 implementation using runes
- `DialGroup.test.ts` — vitest + @testing-library/svelte tests
- `DialGroup.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
