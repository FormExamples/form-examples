# Details

A disclosure widget built on the native `<details>` and `<summary>` elements. Shows and hides supplementary content on demand with full browser-native accessibility.

## What it is

`Details` is a headless wrapper around the HTML `<details>` element. It renders the provided `summary` text inside a `<summary>` element and the `children` snippet as the expandable content. The `open` state is bindable, so parent components can both read and drive the expanded/collapsed state.

## What it does

- Renders `<details>` with a `<summary>` toggle and a child content region.
- Binds the `open` attribute for two-way state sync.
- Leaves all visual styling (arrows, spacing, animation) to consumer CSS.

## When to use it

- FAQ items, progressive disclosure, optional explanatory text.
- Any case where the standards-based `<details>` semantics are sufficient.
- Content that should expand and collapse even without JavaScript.

## When not to use it

- Use `Collapsible` for a summary snippet or `Expander` for a button trigger.
- When the content must be announced as a dialog or a live region.

## How to use it

Pass a required `summary` string and wrap the revealed content in the `children` snippet.

```svelte
<script lang="ts">
  import Details from "./Details.svelte";
</script>

<Details summary="More information">
  <p>Additional details shown when expanded.</p>
</Details>
```

## Props

| Prop        | Type      | Default  | Description                                        |
| ----------- | --------- | -------- | -------------------------------------------------- |
| `class`     | `string`  | `""`     | CSS class appended to the base class.              |
| `summary`   | `string`  | required | Text shown in the clickable `<summary>`.           |
| `open`      | `boolean` | `false`  | Whether the details section is expanded. Bindable. |
| `printOpen` | `boolean` | `true`   | Open for print and restore afterwards.             |
| `children`  | `Snippet` | required | Content revealed when expanded.                    |
| `...rest`   | `unknown` | —        | Additional HTML attributes on the `<details>`.     |

## Usage

The summary stays focusable when `aria-disabled` prevents the user from toggling it. With `printOpen` enabled, printing opens closed disclosures in their own window, including an iframe. After printing, the component restores the previous state and group name.

```svelte
<script lang="ts">
  import Details from "./Details.svelte";
  let locked = $state(true);
  let open = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={locked}
  /> Lock disclosure</label
>
<Details
  summary="Travel directions"
  printOpen
  bind:open
  aria-disabled={locked}
>
  <p>Walk from the station to the library.</p>
</Details>
<output>{open ? "Open" : "Closed"}</output>
```

### Opening a section from another control

Bind `open` to a local variable to reveal a section from a button or another action. Give related disclosures a unique shared name if only one should be open at a time.

```svelte
<script lang="ts">
  import Details from "./Details.svelte";

  const group = $props.id();
  let returns = $state(false);
</script>

<button
  type="button"
  onclick={() => (returns = true)}>Read the returns policy</button
>
<Details
  name={group}
  summary="Delivery"
  open
>
  <p>Standard delivery takes three working days.</p>
</Details>
<Details
  name={group}
  summary="Returns"
  bind:open={returns}
>
  <p>Keep the receipt with your order.</p>
</Details>
```

## Accessibility

- `<details>` and `<summary>` natively expose disclosure semantics. No extra ARIA needed.
- Keyboard: Enter and Space on the focused `<summary>` toggle the state.
- Assistive technology announces the expanded/collapsed state automatically.

## Related components

- `Expander` — button-triggered disclosure with `aria-expanded`/`aria-controls`.
- `Collapsible` — generic collapsible container.
- `AccordionList` / `AccordionListItem` — grouped disclosures in an accordion pattern.

---

Lily™ and Lily Design System™ are trademarks.
