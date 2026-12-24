# NestList

NestList is one level of a nest navigation, as an ordered list. Holds the rows of one level of a nest navigation.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders an `<ol>`; its children are `nest-list-item`s
- The top-level list is always rendered visible; a list inside a `nest-list-item` is `hidden` until that row is open
- `data-current` marks the one level shown

## Props

- `label`: string (optional) -- accessible name of this level
- `children`: Snippet (required) -- the rows
- `...restProps`: unknown -- additional attributes spread onto the `<ol>`

## Usage

The opener’s `aria-controls` follows the list ID, including changes after mount. Removing the list clears that reference. Omit `id` to let the navigation generate one.

```svelte
<script lang="ts">
  import NestNav from "../NestNav/NestNav.svelte";
  import NestButton from "../NestButton/NestButton.svelte";
  import NestBackButton from "../NestBackButton/NestBackButton.svelte";
  import NestList from "./NestList.svelte";
  import NestListItem from "../NestListItem/NestListItem.svelte";
  let path = $state<string[]>([]);
  const id = $props.id();
  let revised = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={revised}
  /> Use the updated list ID</label
>
<NestNav
  label="Departments"
  bind:path
>
  <NestList>
    <NestListItem><a href="/gifts">Gifts</a></NestListItem>
    <NestListItem value="books">
      <NestButton>Books</NestButton>
      <NestList
        label="Books"
        id={revised ? `${id}-updated` : `${id}-books`}
      >
        <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
        <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
      </NestList>
    </NestListItem>
  </NestList>
</NestNav>
<output>{path.join(" / ") || "Home"}</output>
```

## Keyboard Interactions

- None of its own

## ARIA

- `aria-label={label}` when given -- names a deeper level
- `id` -- generated for a nested list, so its `nest-button` can point at it with `aria-controls`

## When to Use

- Inside `nest-nav`, once for the top level and once inside each row that opens another

## When Not to Use

- Outside `nest-nav`: use `section-list` or a plain list

## Headless

This headless component renders a `<ol>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `nest-nav`.

## Styles

The consumer provides all CSS styling via the `.nest-list` class.

## Testing

- Verify the component renders a `<ol>` with class `nest-list`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
