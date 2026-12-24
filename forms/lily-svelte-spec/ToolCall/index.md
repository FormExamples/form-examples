# ToolCall

A headless wrapper for a collapsible record of one tool invocation by an AI agent, with a name, a status word, and its input, output or error.

## Canonical documentation

See [components/tool-call/index.md](../../../components/tool-call/index.md) for the full component documentation: ARIA, behaviour, props and guidance.

## Usage

Give the `summary` a visible name and status in the language of the page. Without a summary snippet the component can use `aria-label` as its text. With neither a snippet nor a label, the browser supplies its default summary.

```svelte
<script lang="ts">
  import ToolCall from "./ToolCall.svelte";
  import ToolCallName from "../ToolCallName/ToolCallName.svelte";
  import ToolCallStatus from "../ToolCallStatus/ToolCallStatus.svelte";
  import ToolCallOutput from "../ToolCallOutput/ToolCallOutput.svelte";
  let running = $state(true);
  const status = $derived(running ? "running" : "done");
</script>

<ToolCall {status}>
  {#snippet summary()}<ToolCallName>Catalogue search</ToolCallName>
    <ToolCallStatus {status}>{running ? "Searching" : "Complete"}</ToolCallStatus>{/snippet}
  <ToolCallOutput label="Results"
    >{running ? "Waiting for results" : "Three titles found"}</ToolCallOutput
  >
</ToolCall>
<button
  type="button"
  onclick={() => (running = false)}>Complete search</button
>
```

## Contract

The root of a tool-call record: a native `<details>` closed by default. Put `ToolCallName` and `ToolCallStatus` in the summary and `ToolCallInput`, `ToolCallOutput` or `ToolCallError` in the body.

---

Lily™ and Lily Design System™ are trademarks.
