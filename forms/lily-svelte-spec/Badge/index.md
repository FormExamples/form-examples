# Badge

An inline label for counts, statuses or categories. It renders plain text by default.

## What it is

A headless Svelte 5 component outputting a single `<span>`. Category: small-label primitive alongside `Tag`, `Flair`, and `AiLabel`.

## What it does

- A static badge with an accessible name has `role="img"`. An unnamed static badge keeps its native text semantics.
- Uses a nonblank `aria-label` or `label` for a count that needs context. A reference in `aria-labelledby` can also name the badge.
- Exposes `data-type` for CSS styling hooks.
- Spreads additional HTML attributes onto the `<span>`.

## When to use it

- Notification counts on a bell icon.
- "New", "Beta", "Draft" micro-labels.
- Status pills (Success, Error, Warning) inline with text.
- Static category tags and counts.

## When not to use it

- For interactive category toggles — use `Tag` / `TagGroup`.
- For AI indication — use `AiLabel`.
- For decorative highlight — use `Flair`.
- For persistent prominent messaging — use `Alert` or `Banner`.
- For a page-wide count that auto-updates aloud — prefer a dedicated `aria-live` region.

## How to use it

Import `Badge` from `./Badge.svelte`. Provide children for the visible content. Optionally pass `type` for semantic variant and `label` for extra screen-reader context.

## Props

- `class` — string, default `""`. CSS class appended to `badge`.
- `type` — `"default" | "info" | "success" | "warning" | "error"`, default `"default"`.
- `label` — string, optional. Accessible name override.
- `live` — boolean, default `false`. Set to true for a polite live region.
- `children` — `Snippet`, required. Badge content.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

Opt into `live` when a count changes after an action. Include the unit in the text so the update makes sense on its own.

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";
  let unread = $state(3);
</script>

<Badge live>{unread} unread messages</Badge>
<button
  type="button"
  onclick={() => (unread = 0)}>Mark all as read</button
>
```

### Simple text badge

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";
</script>

<Badge>New</Badge>
```

### Count badge with accessible context

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";

  let unread = $state(3);
</script>

<Badge label="{unread} unread messages">{unread}</Badge>
```

### Status variants

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";
</script>

<Badge type="info">Info</Badge>
<Badge type="success">Saved</Badge>
<Badge type="warning">Pending</Badge>
<Badge type="error">Failed</Badge>
```

### Inside a button label

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";
  import Button from "../Button/Button.svelte";

  let unread = $state(12);
</script>

<Button>
  Messages <Badge label="{unread} unread">{unread}</Badge>
</Button>
```

### Reactive status

```svelte
<script lang="ts">
  import Badge from "./Badge.svelte";

  let status = $state<"success" | "warning" | "error">("success");
  let text = $derived({ success: "Online", warning: "Degraded", error: "Offline" }[status]);
</script>

<Badge type={status}>{text}</Badge>
```

## Accessibility

- With `live`, `role="status"` creates a polite live region so changes are announced at a natural pause.
- `aria-label` gives screen readers full context when the visible text is minimal.
- `data-type` is for styling only.
- Not interactive — not keyboard reachable by default.

## Related components

- `Tag`, `TagGroup` — interactive keyword labels.
- `AiLabel` — AI transparency indicator.
- `Flair` — decorative inline highlight.
- `Character` — single character display.
- `Alert`, `Notification`, `Toast` — larger feedback surfaces.

---

Lily™ and Lily Design System™ are trademarks.
