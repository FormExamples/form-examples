# DescriptionListItem

One key-value pair in a description list using dt and dd elements.

## Canonical documentation

See [components/description-list-item/index.md](../../../components/description-list-item/index.md) for the full component documentation, including ARIA, keyboard interactions, props, and usage guidance.

## Usage

Group each term and its definitions in the same item. Use `dt` for the term and `dd` for each definition. Use `aria-label` to name the list.

```svelte
<script lang="ts">
  import DescriptionList from "../DescriptionList/DescriptionList.svelte";
  import DescriptionListItem from "./DescriptionListItem.svelte";
</script>

<DescriptionList aria-label="Delivery details"
  ><DescriptionListItem
    ><dt>Arrival</dt>
    <dd>Friday</dd></DescriptionListItem
  ><DescriptionListItem
    ><dt>Collection point</dt>
    <dd>Station entrance</dd></DescriptionListItem
  ></DescriptionList
>
```

## Files

- `DescriptionListItem.svelte` — Svelte 5 implementation using runes
- `DescriptionListItem.test.ts` — vitest + @testing-library/svelte tests
- `DescriptionListItem.stories.svelte` — Storybook stories

---

Lily™ and Lily Design System™ are trademarks.
