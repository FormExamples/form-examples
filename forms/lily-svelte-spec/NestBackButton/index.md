# NestBackButton

NestBackButton is a button that moves a nest navigation one level back. Returns to the level above.

**Status:** experimental — added 2026-12-05; not yet exercised with a screen reader.

## Implementation Notes

- Renders a `<button type="button">`, in a row of its own at the start of a deeper level
- Pressing it closes its level and any below, and returns focus to the button that opened it
- `hidden` in the top-level list, which has nothing above it

## Props

- `label`: string (optional) -- accessible name when the visible words do not say where it goes, such as "Back to all departments"
- `children`: Snippet (required) -- the visible words, usually the name of the level above
- `...restProps`: unknown -- additional attributes spread onto the `<button>`

## Usage

Place the back button first so keyboard users can return immediately. You can cancel a return in `onclick` with `event.preventDefault()`. Keep an accessible way back available whenever you disable the button.

```svelte
<script lang="ts">
  import NestNav from "../NestNav/NestNav.svelte";
  import NestButton from "../NestButton/NestButton.svelte";
  import NestBackButton from "./NestBackButton.svelte";
  import NestList from "../NestList/NestList.svelte";
  import NestListItem from "../NestListItem/NestListItem.svelte";
  let path = $state<string[]>(["books"]);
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
      <NestButton>Books</NestButton>
      <NestList label="Books">
        <NestListItem
          ><NestBackButton
            onclick={(event) => {
              if (locked) event.preventDefault();
            }}>All departments</NestBackButton
          ></NestListItem
        >
        <NestListItem><a href="/books/fiction">Fiction</a></NestListItem>
      </NestList>
    </NestListItem>
  </NestList>
</NestNav>
<output>{path.join(" / ") || "Home"}</output>
```

## Keyboard Interactions

- Enter / Space: go back (native button)

## ARIA

- `aria-label={label}` when given -- keep the visible words inside it (WCAG 2.5.3)

## When to Use

- Once in every level below the top

## When Not to Use

- To leave the page: use `back-link`

## Headless

This headless component renders a `<button>`. It ships no CSS and no text: how a level slides in, and which way, is the theme's work, from `data-direction` on `nest-nav`.

## Styles

The consumer provides all CSS styling via the `.nest-back-button` class.

## Testing

- Verify the component renders a `<button>` with class `nest-back-button`
- Verify only the open level can be seen and reached
- Verify focus after going deeper and after going back
- Verify pass-through attributes are applied

## References

- AGENTS/headless.md

---

Lily™ and Lily Design System™ are trademarks.
