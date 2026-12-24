# BodyMap

A picker for marking regions of the body on a consumer-supplied drawing, with a checkbox for each region.

A Svelte 5 component that renders `<fieldset>`.

See `components/body-map/index.md` for the canonical documentation, and [spec/healthcare-ui](https://github.com/LilyDesignSystem/lily-design-system/blob/main/spec/healthcare-ui/index.md) for the rules.

## Selection and form reset

Use `bind:selected` to follow both drawing clicks and checkbox changes. The drawing stays out of the tab order. Each region needs a checkbox label that makes sense without the drawing. Replacing a shape or changing its `data-region` updates its selection marker.

Setting `disabled` on the fieldset disables both input methods. A form reset restores the initial region IDs, checkboxes and drawing. Cancelling a reset preserves the current choices.

## Props

- `label`: string (required) — the question, rendered as the `<legend>`
- `regions`: { id, label }[] (required) — the regions, in the order the list shows them
- `selected`: string[] (optional) — the chosen region ids (bindable or controlled)
- `name`: string (optional) — the checkboxes' form name
- `form`: string (optional) — the ID of the form that submits the selected region IDs and resets the checkboxes and drawing. Omit it to use the surrounding form.
- `children`: slot (optional) — the drawing; mark each clickable shape with `data-region`

---

Lily™ and Lily Design System™ are trademarks.
