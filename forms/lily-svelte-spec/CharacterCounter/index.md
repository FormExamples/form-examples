# CharacterCounter

A headless status display that shows the current character count for a text input, with an optional maximum. It renders a visible count that is `aria-hidden` and a visually hidden `role="status"` that takes the same text once typing pauses (`announceDelay`, default 1000 ms), so a run of keystrokes is announced once.

## What it is

CharacterCounter is a passive `<span>` that formats and announces a character count. The component itself does not count characters; callers pass the current `count` (typically `text.length`) and optionally `max`. It computes `remaining` and `overLimit` internally via `$derived()`.

Display format is `"count / max"` when `max` is provided, or just `"count"` otherwise.

## What it does

- Renders `<span class="character-counter">` holding `.character-counter-text` (`aria-hidden`) and `.character-counter-status` (a hidden `role="status"` with an optional `aria-label`), updated after `announceDelay` ms of quiet.
- Displays `count / max` or `count`.
- Adds `data-count`, `data-max`, `data-remaining` attributes.
- Adds `data-over-limit` only when `count > max`.

## When to use it

- Next to text inputs or textareas with a character limit (SMS, tweet-style inputs, bios, summaries).
- When assistive technology users need updates on the character count as they type.
- When visual style should change near or over the limit via CSS selectors.

## When not to use it

- For pure progress indication not tied to characters — use `Progress` or `Meter`.
- For validation error messages — use `ErrorMessage` or `Field`.
- For a combined text-area-input + counter — use `TextAreaInputWithCharacterCounter`.

## How to use it

Pass `count={text.length}` from the parent and optionally `max`. The component auto-announces updates because it is a live region; you do not need to manage that.

## Props

| Prop            | Type       | Default     | Description                                                       |
| --------------- | ---------- | ----------- | ----------------------------------------------------------------- |
| `class`         | `string`   | `""`        | CSS class name appended to the base class.                        |
| `count`         | `number`   | `0`         | Current character count.                                          |
| `max`           | `number`   | `undefined` | Optional maximum used to compute `remaining` and `over-limit`.    |
| `label`         | `string`   | `undefined` | `aria-label` context (e.g. "Characters").                         |
| `threshold`     | `number`   | `undefined` | Minimum count for an announcement.                                |
| `announceDelay` | `number`   | `1000`      | Pause in milliseconds before announcing a changed count.          |
| `format`        | `function` | `undefined` | Build localized text from `count`, `max`, `remaining` and `over`. |
| `...restProps`  | `unknown`  | —           | Additional attributes spread onto the `<span>`.                   |

## Usage

The visible count changes with each edit. Set `announceDelay` to zero for immediate status updates. Set `threshold` to keep the status empty until the user approaches the limit. Deleting text below the threshold clears the old announcement immediately.

```svelte
<script lang="ts">
  import CharacterCounter from "./CharacterCounter.svelte";
  let title = $state("");
</script>

<label>Title <input bind:value={title} /></label>
<CharacterCounter
  count={title.length}
  max={10}
  threshold={8}
  label="Title characters"
  announceDelay={200}
/>
```

```svelte
<script lang="ts">
  import CharacterCounter from "./CharacterCounter.svelte";

  let text = $state("");
</script>

<label
  >Message <textarea
    bind:value={text}
    maxlength={280}></textarea></label
>
<CharacterCounter
  count={text.length}
  max={280}
  label="Characters"
/>
```

```svelte
<script lang="ts">
  import CharacterCounter from "./CharacterCounter.svelte";

  let text = $state("");
</script>

<label
  >Notes <input
    type="text"
    bind:value={text}
  /></label
>
<CharacterCounter
  count={text.length}
  label="Characters typed"
/>
```

```svelte
<script lang="ts">
  import CharacterCounter from "./CharacterCounter.svelte";

  let text = $state("Already over the limit for this demo.");
</script>

<CharacterCounter
  count={text.length}
  max={10}
  label="Bio"
/>
```

```svelte
<script lang="ts">
  import CharacterCounter from "./CharacterCounter.svelte";

  let title = $state("");
  const MAX = 60;
</script>

<label>
  Title
  <input
    type="text"
    bind:value={title}
    maxlength={MAX}
  />
</label>
<CharacterCounter
  count={title.length}
  max={MAX}
  label="Title characters"
/>
```

## Accessibility

- The status is announced once per pause in typing, not per keystroke.
- `aria-label` gives the counter meaning when read standalone.
- Visual style for over-limit state should rely on `[data-over-limit]` so screen readers and visual users get parallel signals.

## Related components

- `TextAreaInputWithCharacterCounter` — combines a text-area-input with this counter.
- `ErrorMessage` — error text for form fields.
- `Progress`, `Meter` — generic numeric progress displays.

---

Lily™ and Lily Design System™ are trademarks.
