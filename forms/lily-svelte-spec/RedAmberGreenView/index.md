# RedAmberGreenView

A headless read-only display of a Red/Amber/Green (RAG) status. Renders the value inside a `<span>` with an accessible label so screen readers announce both the context and the displayed status.

## What it is

- Component: `RedAmberGreenView`
- HTML element: `<span>`
- Role: inline text
- Category: view (read-only display sibling of `RedAmberGreenRadioGroup`)

## What it does

- Displays a RAG status string as inline text.
- Renders an optional text prefix inside a `.screen-reader-span`.
- Spreads additional HTML attributes onto the `<span>` (e.g. `data-testid` or color-coding hooks).
- Performs no validation or formatting — the consumer supplies the status value.

## When to use it

- Dashboards, reports, and summary cards that display a previously captured RAG status.
- Inline surfacing of project or risk health in read-only contexts.
- Alongside other read-only status information (e.g. inside a `SummaryList`).

## When not to use it

- To capture a RAG value — use `RedAmberGreenRadioGroup` or compose `RedAmberGreenRadioInput`s.
- For a five-level scale — use `RedOrangeYellowGreenBlueView`.
- For rating or satisfaction displays — use `FiveStarRatingView`, `FiveFaceRatingView`, `NetPromoterScoreView`.

## How to use it

Provide a visible caption or use `label` for additional context.

```ts
import RedAmberGreenView from "./RedAmberGreenView.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `red-amber-green-view`.
- `label`: optional string. Omit it when a visible caption already describes the value.
- `value`: string, default `""`. The RAG status to display (e.g. `"red"`, `"amber"`, `"green"`).
- `...restProps`: spread onto the `<span>`.

## Usage

Store the selected option in the application's change handler. The read-only preview updates while focus stays on the selected radio. Display the option's text and keep the colour key in `data-value` for styling.

```svelte
<script lang="ts">
  import RedAmberGreenView from "./RedAmberGreenView.svelte";
  import RedAmberGreenRadioGroup from "../RedAmberGreenRadioGroup/RedAmberGreenRadioGroup.svelte";
  import RedAmberGreenRadioInput from "../RedAmberGreenRadioInput/RedAmberGreenRadioInput.svelte";
  const options = [
    { value: "red", label: "Blocked" },
    { value: "amber", label: "At risk" },
    { value: "green", label: "On track" },
  ];
  let selection = $state<(typeof options)[number]>();
</script>

<RedAmberGreenRadioGroup>
  <legend>Project status</legend>
  {#each options as option (option.value)}
    <label>
      <RedAmberGreenRadioInput
        name="status"
        value={option.value}
        checked={selection?.value === option.value}
        onchange={() => (selection = option)}
      />
      {option.label}
    </label>
  {/each}
</RedAmberGreenRadioGroup>
<div role="status">
  {#if selection}<p>
      Project status <RedAmberGreenView
        value={selection.label}
        data-value={selection.value}
      />
    </p>
  {/if}
</div>
```

### Basic example

```svelte
<script lang="ts">
  import RedAmberGreenView from "./RedAmberGreenView.svelte";
</script>

<RedAmberGreenView
  label="Project status"
  value="green"
/>
```

### Dynamic value

```svelte
<script lang="ts">
  import RedAmberGreenView from "./RedAmberGreenView.svelte";

  let status = $state("amber");
</script>

<RedAmberGreenView
  label="Health check"
  value={status}
/>
```

### Color-coded via data attribute

```svelte
<script lang="ts">
  import RedAmberGreenView from "./RedAmberGreenView.svelte";
</script>

<RedAmberGreenView
  label="Risk level"
  value="amber"
  data-tone="warning"
/>
```

### Localized value

```svelte
<script lang="ts">
  import RedAmberGreenView from "./RedAmberGreenView.svelte";
</script>

<RedAmberGreenView
  label="Estado"
  value="rojo"
/>
```

## Accessibility

- The plain `<span>` has no accessible name. Its text includes the optional label before the value.
- No interactive behavior; the component is not focusable.
- WCAG 2.2 AAA: color alone is insufficient — always render a text value so status is communicated independently of hue.

## Related components

- `RedAmberGreenRadioGroup` — group of radio options.
- `RedAmberGreenRadioInput` — one radio option.
- `RedOrangeYellowGreenBlueView` — five-level status view.
- Other read-only status views: `FiveStarRatingView`, `FiveFaceRatingView`, `NetPromoterScoreView`.

---

Lily™ and Lily Design System™ are trademarks.
