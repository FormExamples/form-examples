# ToolCallError

A headless wrapper for the error shown when a tool call fails.

## Canonical documentation

See [components/tool-call-error/index.md](../../../components/tool-call-error/index.md) for the full component documentation: ARIA, behaviour, props and guidance.

## Usage

```svelte
<script lang="ts">
  import ToolCallError from "./ToolCallError.svelte";
</script>

<ToolCallError>Search unavailable. Try again later.</ToolCallError>
```

## Contract

The error shown when a tool call fails. A `<div role="alert">` so the message is announced when it appears.

---

Lily™ and Lily Design System™ are trademarks.
