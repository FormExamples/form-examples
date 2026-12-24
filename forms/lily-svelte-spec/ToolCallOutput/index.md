# ToolCallOutput

A headless wrapper for the output or result returned by a tool in a tool call.

## Canonical documentation

See [components/tool-call-output/index.md](../../../components/tool-call-output/index.md) for the full component documentation: ARIA, behaviour, props and guidance.

## Usage

```svelte
<script lang="ts">
  import ToolCallOutput from "./ToolCallOutput.svelte";
</script>

<ToolCallOutput>Open from 9 am to 5 pm</ToolCallOutput>
```

## Contract

The output or result returned by the tool. A `<div>` that becomes a named group when `label` is given.

---

Lily™ and Lily Design System™ are trademarks.
