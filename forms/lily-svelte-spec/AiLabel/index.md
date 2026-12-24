# AiLabel

An inline indicator that marks AI-generated or AI-enhanced content and provides a pathway to AI explainability. Renders a single `<span>` with visible text and an `aria-label`. Inspired by the Carbon Design System AI Label.

## What it is

A headless Svelte 5 component outputting a bare `<span>` with the base class `ai-label`. Category: content metadata / transparency primitive.

## What it does

- Renders `<span class="ai-label {className}" aria-label={label}>{text}</span>`.
- Uses the visible text for its name when no label is supplied.
- Spreads additional HTML attributes onto the `<span>`.

## When to use it

- Inline inside prose to flag an AI-generated summary, answer, or suggestion.
- Beside a chatbot response, generated headline, or AI-assisted recommendation.
- Anywhere transparency about automated content is required.

## When not to use it

- For interactive AI explainability actions — wrap the label in a `Button` or put it inside a `Popover` trigger.
- For a full banner-level disclosure — use `Banner` or `InformationCallout`.
- For category or status badges unrelated to AI — use `Badge` or `Tag`.

## How to use it

Provide translated text and an optional longer name.

## Props

- `class` — string, default `""`. CSS class appended to `ai-label`.
- `label` — optional string. A longer description for assistive technology.
- `text` — required string. Visible text inside the span.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

Supply the visible text in the reader's language. By default it also names the indicator. Pass `label` when an abbreviation needs more context.

```svelte
<script lang="ts">
  import AiLabel from "./AiLabel.svelte";
</script>

<p>Summary <AiLabel text="AI-generated" /></p>
```

### Custom visible text and label

```svelte
<script lang="ts">
  import AiLabel from "./AiLabel.svelte";
</script>

<AiLabel
  text="AI generated"
  label="This content was AI generated"
/>
```

### Localized label

```svelte
<script lang="ts">
  import AiLabel from "./AiLabel.svelte";

  const text = "IA";
  const label = "Contenu généré par IA";
</script>

<AiLabel
  {text}
  {label}
/>
```

### Wrapped in a button for explainability

```svelte
<script lang="ts">
  import AiLabel from "./AiLabel.svelte";

  let showExplain = $state(false);
</script>

<button
  type="button"
  onclick={() => (showExplain = !showExplain)}
>
  <AiLabel
    text="AI"
    label="Open AI explanation"
  />
</button>
{#if showExplain}<p>This answer was generated using ...</p>{/if}
```

### With data attributes for tracking

```svelte
<script lang="ts">
  import AiLabel from "./AiLabel.svelte";
</script>

<AiLabel
  text="AI"
  label="AI-generated summary"
  data-testid="ai-badge"
  data-source="gpt-5"
/>
```

## Accessibility

- The indicator uses `role="img"` with an accessible name derived from the label or visible text.
- Display-only, no keyboard behavior. Wrap in `<button>` if interactive.
- Consumer-supplied CSS should provide sufficient contrast.
- Follows AI transparency guidance.

## Related components

- `Badge` — short status or count label (non-AI semantics).
- `Tag` — keyword label for categorization.
- `Flair` — decorative inline highlight.
- `Banner` / `InformationCallout` — page-level AI disclosures.

---

Lily™ and Lily Design System™ are trademarks.
