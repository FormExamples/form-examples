# NetPromoterScoreView

A headless read-only display of a Net Promoter Score value. Renders a `<span>` with an accessible label so screen readers announce both the context and the displayed score.

## What it is

- Component: `NetPromoterScoreView`
- HTML element: `<span>`
- Role: inline text
- Category: view (read-only display half of the Input/View pattern for NPS)

## What it does

- Displays an NPS score value as inline text content.
- Renders an optional text prefix inside a `.screen-reader-span`.
- Spreads additional attributes onto the `<span>` for hooks such as `data-testid` or color-coding.
- Performs no validation, formatting, or classification — consumers supply the value.

## When to use it

- Dashboards, reports, summary cards that show a previously captured NPS score.
- Detail views where the score is informational rather than editable.
- Alongside other read-only person or customer data (e.g. inside a `SummaryList`).

## When not to use it

- To capture an NPS score: use `NetPromoterScoreRadioGroup` with `NetPromoterScoreRadioInput`.
- To show star or face ratings: use `FiveStarRatingView` or `FiveFaceRatingView`.
- To show status levels (RAG, ROYGB): use `RedAmberGreenView` or `RedOrangeYellowGreenBlueView`.

## How to use it

Provide a visible caption or use `label` for additional context.

```ts
import NetPromoterScoreView from "./NetPromoterScoreView.svelte";
```

## Props

- `class` (`className`): string, default `""`. Extra CSS class appended to `net-promoter-score-view`.
- `label`: optional string. Omit it when a visible caption already describes the value.
- `value`: string, default `""`. The NPS score to display.
- `...restProps`: any other HTML attributes are spread onto the `<span>`.

## Usage

Store the selected option in the application's change handler. The read-only preview updates while focus stays on the selected radio. Keep the score as a string to match the value prop, including for a score of zero.

```svelte
<script lang="ts">
  import NetPromoterScoreView from "./NetPromoterScoreView.svelte";
  import NetPromoterScoreRadioGroup from "../NetPromoterScoreRadioGroup/NetPromoterScoreRadioGroup.svelte";
  import NetPromoterScoreRadioInput from "../NetPromoterScoreRadioInput/NetPromoterScoreRadioInput.svelte";
  const options = [
    { value: "0", label: "0 — Not at all likely" },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3", label: "3" },
    { value: "4", label: "4" },
    { value: "5", label: "5" },
    { value: "6", label: "6" },
    { value: "7", label: "7" },
    { value: "8", label: "8" },
    { value: "9", label: "9" },
    { value: "10", label: "10 — Extremely likely" },
  ];
  let selection = $state<(typeof options)[number]>();
</script>

<NetPromoterScoreRadioGroup>
  <legend>How likely are you to recommend us?</legend>
  {#each options as option (option.value)}
    <label>
      <NetPromoterScoreRadioInput
        name="score"
        value={option.value}
        checked={selection?.value === option.value}
        onchange={() => (selection = option)}
      />
      {option.label}
    </label>
  {/each}
</NetPromoterScoreRadioGroup>
<div role="status">
  {#if selection}<p>Recommendation score <NetPromoterScoreView value={selection.value} /></p>
  {/if}
</div>
```

### Basic example

```svelte
<script lang="ts">
  import NetPromoterScoreView from "./NetPromoterScoreView.svelte";
</script>

<NetPromoterScoreView
  label="NPS Score"
  value="8"
/>
```

### Dynamic value

```svelte
<script lang="ts">
  import NetPromoterScoreView from "./NetPromoterScoreView.svelte";

  let score = $state("9");
</script>

<NetPromoterScoreView
  label="Customer rating"
  value={score}
/>
```

### Color-coded via data attribute

```svelte
<script lang="ts">
  import NetPromoterScoreView from "./NetPromoterScoreView.svelte";
</script>

<NetPromoterScoreView
  label="NPS"
  value="3"
  data-band="detractor"
/>
```

## Accessibility

- The plain `<span>` has no accessible name. Its text includes the optional label before the value.
- No interactive behavior; the component is not focusable and exposes no keyboard affordances.
- WCAG 2.2 AAA: consumer-supplied CSS must maintain color contrast if using color coding by score.

## Related components

- `NetPromoterScoreRadioGroup`, `NetPromoterScoreRadioInput` — capture an NPS score.
- `FiveStarRatingView`, `FiveFaceRatingView` — sibling rating view components.
- `RedAmberGreenView`, `RedOrangeYellowGreenBlueView` — sibling read-only status displays.

---

Lily™ and Lily Design System™ are trademarks.
