# ValidationList

A live-feedback list of input validation rules with pending, passed, and failed states. This headless Svelte component renders a `<ul>` with `aria-live="polite"` to make changes to the text available to assistive technology.

## What it is

A headless Svelte 5 component inspired by the U.S. Web Design System (USWDS) Validation pattern. Category: forms / feedback.

## What it does

- Renders a `<ul>` with the base class `validation-list` plus consumer `class`.
- Applies the **required** `aria-label`.
- Defaults to `aria-live="polite"` for updates to the text of the rules.
- Spreads `...restProps` onto the `<ul>`.

## When to use it

- Live password requirement checklists.
- Inline rule feedback for fields where multiple constraints must pass.

## When not to use it

- For a one-shot error summary, use `ErrorSummary`.
- For a single error message tied to a field, use `ErrorMessage`.

## Props

- `class` — string, default `""`. CSS class appended to `validation-list`.
- `label` — string, **required**. `aria-label` naming the list.
- `live` — `"polite"` by default. Also accepts `"assertive"` and `"off"`.
- `atomic` — optional boolean. Set to true to request that the whole region be read on each update.
- `children` — `Snippet`, required. Validation list item children.
- `...restProps` — additional HTML attributes spread onto the `<ul>`.

## Usage

Render the rule and its status together. A change to `data-status` alone does not change the text of the live region.

```svelte
<script lang="ts">
  import ValidationList from "./ValidationList.svelte";
  import ValidationListItem from "../ValidationListItem/ValidationListItem.svelte";
  import TextInput from "../TextInput/TextInput.svelte";
  let title = $state("");
  const longEnough = $derived(title.trim().length >= 3);
  const status = $derived(!title ? "pending" : longEnough ? "passed" : "failed");
</script>

<label>Title <TextInput bind:value={title} /></label><ValidationList
  label="Title requirements"
  atomic
  ><ValidationListItem {status}
    >At least three characters — {status === "pending"
      ? "Pending"
      : longEnough
        ? "Passed"
        : "Too short"}</ValidationListItem
  ></ValidationList
>
```

## Accessibility

- Use the default polite setting for routine changes. Keep the list mounted as the text updates.
- `aria-label` names the list (typically the related field).

## Related components

- `ValidationListItem` — one rule with a status.
- `ErrorMessage` — single field error.
- `ErrorSummary` — top-of-form error list.

## References

- USWDS Validation: https://designsystem.digital.gov/components/validation/
- WAI-ARIA aria-live: https://www.w3.org/TR/wai-aria-1.2/#aria-live

---

Lily™ and Lily Design System™ are trademarks.
