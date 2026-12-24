# DecisionSupportCard

A clinical decision support card with a summary, urgency indicator, source, suggestions and override reasons.

The summary names the group by default. A dismiss button creates a form inside the card. Place a dismissible card outside other forms.

If you supply reasons, provide a label and a placeholder. Each reason needs a unique, nonblank code. Blank codes are ignored. If the list contains only blank codes, dismissal stays blocked. To allow dismissal without a reason, omit the list or pass an empty array.

Submitting without a required choice marks the select invalid and focuses it. Resetting the form or hiding the dismiss control clears the selection and the error. Cancelling a reset preserves the selection.

See `components/decision-support-card/index.md` for the canonical documentation, and [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) for the rules.

## Props

- `cardId` — optional stable, nonblank string identifying the card. Use a distinct ID for cards with identical wording. A new ID clears the selection. Without an ID, changes to the summary, indicator or source label clear it.
- `summary`: string (required) — the one-sentence summary (CDS Hooks: under 140 characters); names the card
- `indicator`: "info" | "warning" | "critical" (required) — rendered as `data-indicator`
- `indicatorLabel`: string (required) — the indicator in words
- `sourceLabel`: string (required) — where the guidance comes from
- `sourceHref`: string (optional) — a link to the source
- `suggestions`: { id, label, isRecommended? }[] (optional) — each a button
- `links`: { label, href }[] (optional) — links to more information
- `dismissLabel`: string (optional) — the dismiss button's text; no button without it
- `overrideReasons`: { code, display }[] (optional) — when given, dismissing asks for one
- `overrideReasonLabel`: string (optional) — the reason select's label
- `overrideReasonPlaceholder`: string (optional) — the text of the select's empty first option
- `label`: string (optional) — the accessible name, when it should differ from the summary
- `children`: Snippet (optional) — the detail
- `onSuggestion`: callback (optional) — called with the chosen suggestion's id
- `onDismiss`: callback (optional) — called with the chosen reason's code, or none when no reasons are offered

---

Lily™ and Lily Design System™ are trademarks.
