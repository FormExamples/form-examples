# NestListItem

NestListItem is one row of a nest list, holding a link, or a nest button and the list it opens. Holds one row of a level: a link, a back button, or a button with the list it opens.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders an `<li>`
- `value` names the row in `nest-nav`'s `path`; without one an id is generated, which is enough unless the consumer reads or sets `path`
- `data-open` while its list is on the open path; `hidden` while another row of the same list is open

## Props

- `value`: string (optional) -- the row's name in `path`
- `children`: Snippet (required) -- a link, a `nest-back-button`, or a `nest-button` followed by a `nest-list`
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Usage

Choose a stable `value` that is unique among siblings. If a reused row changes value, the navigation shows the deepest level that still matches `path`. Restoring the value reopens the branch.

```svelte
<script lang="ts">
  import NestNav from "../NestNav/NestNav.svelte";
  import NestButton from "../NestButton/NestButton.svelte";
  import NestBackButton from "../NestBackButton/NestBackButton.svelte";
  import NestList from "../NestList/NestList.svelte";
  import NestListItem from "./NestListItem.svelte";
  let path = $state<string[]>(["books"]);
  let renamed = $state(false);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={renamed}
  /> Change the row key</label
>
<NestNav
  label="Departments"
  bind:path
>
  <NestList>
    <NestListItem><a href="/gifts">Gifts</a></NestListItem>
    <NestListItem value={renamed ? "reading" : "books"}>
      <NestButton>Books</NestButton>
      <NestList label="Books">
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

- None of its own

## When to Use

- Every row of a `nest-list`

## When Not to Use

- Outside a `nest-list`

## Headless

This headless component renders a `<li>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `nest-nav`.

## Styles

The consumer provides all CSS styling via the `.nest-list-item` class.

## Testing

- Verify the component renders a `<li>` with class `nest-list-item`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
