# NestButton

NestButton is a button that moves a nest navigation one level deeper. Opens the level below its row.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<button type="button">`; its row's `nest-list` is what it opens
- Pressing it adds its row to `path` and moves focus into that list
- `hidden` while its level is open: the way back is the `nest-back-button`

## Props

- `children`: Snippet (required) -- the visible name, the consumer's words
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Usage

Use `disabled` to remove the button from the tab order or `aria-disabled` to keep it focusable. Both prevent activation. A consumer can also call `event.preventDefault()` in `onclick` to keep the current level open.

```svelte
<script lang="ts">
  import NestNav from "../NestNav/NestNav.svelte";
  import NestButton from "./NestButton.svelte";
  import NestBackButton from "../NestBackButton/NestBackButton.svelte";
  import NestList from "../NestList/NestList.svelte";
  import NestListItem from "../NestListItem/NestListItem.svelte";
  let path = $state<string[]>([]);
  let locked = $state(true);
</script>

<label
  ><input
    type="checkbox"
    bind:checked={locked}
  /> Keep this level open</label
>
<NestNav
  label="Departments"
  bind:path
>
  <NestList>
    <NestListItem><a href="/gifts">Gifts</a></NestListItem>
    <NestListItem value="books">
      <NestButton
        onclick={(event) => {
          if (locked) event.preventDefault();
        }}>Books</NestButton
      >
      <NestList label="Books">
        <NestListItem><NestBackButton>All departments</NestBackButton></NestListItem>
        <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
      </NestList>
    </NestListItem>
    <NestListItem
      ><NestButton aria-disabled="true">Music</NestButton><NestList label="Music"
        ><NestListItem><NestBackButton>All departments</NestBackButton></NestListItem></NestList
      ></NestListItem
    >
  </NestList>
</NestNav>
<output>{path.join(" / ") || "Home"}</output>
```

## Keyboard Interactions

- Enter / Space: open the level (native button)

## ARIA

- `aria-expanded` -- whether its list is open
- `aria-controls` -- the id of its list

## When to Use

- A row that leads to more rows

## When Not to Use

- A row that leads to a page: use a link. To offer both, make the first row of the level a link to the whole section ("All electronics")

## Headless

This headless component renders a `<button>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `nest-nav`.

## Styles

The consumer provides all CSS styling via the `.nest-button` class.

## Testing

- Verify the component renders a `<button>` with class `nest-button`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
