# FiveFaceRatingView

A read-only display of a 1–5 face rating. Renders a `<span role="img">` whose text content is the label corresponding to the value.

## What it is

`FiveFaceRatingView` is the display-only companion to `FiveFaceRatingRadioGroup`. Given a numeric `value` (1–5) it derives the matching face label from the `labels` array and renders it inside a `<span role="img">` with an `aria-label` for accessibility. The `data-value` attribute exposes the numeric value for consumer CSS.

## What it does

- Renders `<span class="five-face-rating-view" role="img" aria-label={label} data-value={value}>`.
- Derives `faceLabel` via `$derived(labels[value - 1] ?? "")`.
- Shows the derived label as text content.
- Forwards `restProps`.

## When to use it

- Dashboards and summaries where a previously submitted rating should appear.
- Review lists, profile pages, report screens.
- Anywhere a face label should be announced as an image with a meaningful `aria-label`.

## When not to use it

- For capturing a new rating. Use `FiveFaceRatingRadioGroup`.
- For star ratings. Use `FiveStarRatingView`.
- For Net Promoter Score values. Use `NetPromoterScoreView`.
- For free-form text display. Use a plain `<span>`.

## How to use it

Provide the numeric value and a label describing the rating.

```svelte
<script lang="ts">
  import FiveFaceRatingView from "./FiveFaceRatingView.svelte";
</script>

<FiveFaceRatingView
  value={4}
  label="Good rating"
/>
```

## Props

| Prop      | Type       | Default                     | Description                                 |
| --------- | ---------- | --------------------------- | ------------------------------------------- |
| `class`   | `string`   | `""`                        | CSS class appended to the base class.       |
| `value`   | `number`   | required                    | Rating value (1–5).                         |
| `label`   | `string`   | required                    | Accessible name via `aria-label`.           |
| `labels`  | `string[]` | `["1", "2", "3", "4", "5"]` | Text labels for each face.                  |
| `...rest` | `unknown`  | —                           | Additional HTML attributes on the `<span>`. |

## Usage

### Show a selected rating

The radio group holds native inputs. Update the selected value in the change handler and use the same translated words for the radio labels and the read-only result.

```svelte
<script lang="ts">
  import FiveFaceRatingView from "./FiveFaceRatingView.svelte";
  import FiveFaceRatingRadioGroup from "../FiveFaceRatingRadioGroup/FiveFaceRatingRadioGroup.svelte";
  import FiveFaceRatingRadioInput from "../FiveFaceRatingRadioInput/FiveFaceRatingRadioInput.svelte";
  const labels = ["Very poor", "Poor", "Fair", "Good", "Excellent"];
  let rating = $state(3);
</script>

<FiveFaceRatingRadioGroup>
  <legend>Rate the service</legend>
  {#each labels as text, index}
    <label>
      <FiveFaceRatingRadioInput
        name="service"
        value={String(index + 1)}
        checked={rating === index + 1}
        onchange={() => (rating = index + 1)}
      />
      {text}
    </label>
  {/each}
</FiveFaceRatingRadioGroup>
<FiveFaceRatingView
  value={rating}
  {labels}
  label={`Service rating: ${labels[rating - 1]}`}
/>
```

### Localized summary

```svelte
<script lang="ts">
  import FiveFaceRatingView from "./FiveFaceRatingView.svelte";
  const labels = ["Très mauvais", "Mauvais", "Moyen", "Bon", "Excellent"];
</script>

<dl lang="fr">
  <dt>Satisfaction</dt>
  <dd>
    <FiveFaceRatingView
      value={4}
      {labels}
      label="Satisfaction : Bon"
    />
  </dd>
</dl>
```

## Accessibility

- `role="img"` with `aria-label` treats the span as a labelled image, so include the rating in the accessible name. A blank label falls back to the displayed face text.
- `data-value` is a styling hook only; it is not exposed to assistive technology.

## Related components

- `FiveFaceRatingRadioGroup` — picker counterpart (radio-based).
- `FiveFaceRatingRadioInput` — individual face button primitive.
- `FiveStarRatingView`, `NetPromoterScoreView`, `RedAmberGreenView`, `RedOrangeYellowGreenBlueView` — analogous read-only rating views.

---

Lily™ and Lily Design System™ are trademarks.
