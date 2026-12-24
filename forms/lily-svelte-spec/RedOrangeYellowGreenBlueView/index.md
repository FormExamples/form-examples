# RedOrangeYellowGreenBlueView

A headless read-only display of a five-level Red/Orange/Yellow/Green/Blue (ROYGB) status. Renders the value inside a `<span>` with an accessible label so screen readers announce both the context and the displayed status.

## What it is

- Component: `RedOrangeYellowGreenBlueView`
- HTML element: `<span>`
- Role: inline text
- Category: view (read-only display sibling of `RedOrangeYellowGreenBlueRadioGroup`)

## What it does

- Displays a ROYGB status string as inline text.
- Renders an optional text prefix inside a `.screen-reader-span`.
- Spreads additional attributes onto the `<span>`.
- Performs no validation or formatting — the consumer supplies the status value.

## When to use it

- Dashboards, reports, and detail views that display a previously captured ROYGB status.
- Inline surfacing of multi-tier alert or risk level in read-only contexts.
- Alongside other read-only status information inside a `SummaryList`.

## When not to use it

- To capture a ROYGB value — use `RedOrangeYellowGreenBlueRadioGroup` or compose `RedOrangeYellowGreenBlueRadioInput`s.
- For three-level status — use `RedAmberGreenView`.
- For rating / satisfaction displays — use `FiveStarRatingView`, `FiveFaceRatingView`, `NetPromoterScoreView`.

## How to use it

Provide a visible caption or use `label` for additional context.

```ts
import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
```

## Props

- `class` (`className`): string, default `""`. CSS class appended to `red-orange-yellow-green-blue-view`.
- `label`: optional string. Omit it when a visible caption already describes the value.
- `value`: string, default `""`. The ROYGB status (e.g. `"red"`, `"orange"`, `"yellow"`, `"green"`, `"blue"`).
- `...restProps`: spread onto the `<span>`.

## Usage

Store the selected option in the application's change handler. The read-only preview updates while focus stays on the selected radio. Display the option's text and keep the colour key in `data-value` for styling.

```svelte
<script lang="ts">
  import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
  import RedOrangeYellowGreenBlueRadioGroup from "../RedOrangeYellowGreenBlueRadioGroup/RedOrangeYellowGreenBlueRadioGroup.svelte";
  import RedOrangeYellowGreenBlueRadioInput from "../RedOrangeYellowGreenBlueRadioInput/RedOrangeYellowGreenBlueRadioInput.svelte";
  const options = [
    { value: "red", label: "Critical" },
    { value: "orange", label: "High" },
    { value: "yellow", label: "Medium" },
    { value: "green", label: "Low" },
    { value: "blue", label: "Informational" },
  ];
  let selection = $state<(typeof options)[number]>();
</script>

<RedOrangeYellowGreenBlueRadioGroup>
  <legend>Issue priority</legend>
  {#each options as option (option.value)}
    <label>
      <RedOrangeYellowGreenBlueRadioInput
        name="priority"
        value={option.value}
        checked={selection?.value === option.value}
        onchange={() => (selection = option)}
      />
      {option.label}
    </label>
  {/each}
</RedOrangeYellowGreenBlueRadioGroup>
<div role="status">
  {#if selection}<p>
      Priority <RedOrangeYellowGreenBlueView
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
  import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
</script>

<RedOrangeYellowGreenBlueView
  label="Risk level"
  value="yellow"
/>
```

### Dynamic value

```svelte
<script lang="ts">
  import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";

  let level = $state("blue");
</script>

<RedOrangeYellowGreenBlueView
  label="Alert status"
  value={level}
/>
```

### With a data attribute

```svelte
<script lang="ts">
  import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
</script>

<RedOrangeYellowGreenBlueView
  label="System health"
  value="blue"
  data-testid="health"
/>
```

### Localized value

```svelte
<script lang="ts">
  import RedOrangeYellowGreenBlueView from "./RedOrangeYellowGreenBlueView.svelte";
</script>

<RedOrangeYellowGreenBlueView
  label="Nivel"
  value="rojo"
/>
```

## Accessibility

- The plain `<span>` has no accessible name. Its text includes the optional label before the value.
- Not focusable; no keyboard handling.
- WCAG 2.2 AAA: color alone is insufficient — always render a text value so status is communicated independently of hue.

## Related components

- `RedOrangeYellowGreenBlueRadioGroup` — group of radio options.
- `RedOrangeYellowGreenBlueRadioInput` — one radio option.
- `RedAmberGreenView` — three-level status view.
- Other read-only status views: `FiveStarRatingView`, `FiveFaceRatingView`, `NetPromoterScoreView`.

---

Lily™ and Lily Design System™ are trademarks.
