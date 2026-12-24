# SortableListItem

SortableListItem is one item in a sortable list, with move up and move down buttons.

**Status:** experimental — added 2026-12-09; not yet exercised with a screen reader.

## Implementation Notes

- `sortable-list` renders an `<ol>`; each `sortable-list-item` renders an `<li>` with the consumer's content, then `sortable-list-item-up` and `sortable-list-item-down` buttons
- Moving is done with buttons, never only by dragging (WCAG 2.5.7), and needs no pointer
- Use a keyed `{#each}` block and reorder your array in the callback. After Svelte moves the row, focus stays on the same button for repeated moves.
- In Web Components, HTML, Nunjucks and Alpine the list moves the `<li>` itself, updates the ends and dispatches `move`

## Props

- `moveUpLabel`: string (required) -- the move-up button's name, naming the item, such as "Move Milk up"
- `moveDownLabel`: string (required) -- the move-down button's name, such as "Move Milk down"
- `moveFirstLabel`: string (optional) -- the move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button (`sortable-list-item-first`, before move up)
- `moveLastLabel`: string (optional) -- the move-to-the-bottom button's name; without it there is no such button (`sortable-list-item-last`, after move down)
- `first`: boolean (default: false) -- the item is first, so its move-up button is `aria-disabled`
- `last`: boolean (default: false) -- the item is last, so its move-down button is `aria-disabled`
- `onMoveUp`, `onMoveDown`, `onMoveFirst`, `onMoveLast` — optional callbacks that move the item in the consumer’s list. Angular: `moveUp` and `moveDown` outputs. Blazor: `OnMoveUp` and `OnMoveDown`. Web Components, HTML, Nunjucks and Alpine: the list moves the item itself and dispatches `move` (detail: `{from, to}`)
- `children`: slot (required) -- the item's content
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Usage

```svelte
<script lang="ts">
  import SortableListItem from "./SortableListItem.svelte";
  import SortableList from "../SortableList/SortableList.svelte";

  let items = $state([
    { id: 1, name: "Location" },
    { id: 2, name: "Price" },
    { id: 3, name: "Size" },
  ]);
  let announcement = $state("");
  function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;
    const [item] = items.splice(from, 1);
    items.splice(to, 0, item);
    announcement = `${item.name} moved to position ${to + 1} of ${items.length}.`;
  }
</script>

<SortableList label="Your priorities, most important first">
  {#each items as item, index (item.id)}
    <SortableListItem
      moveUpLabel={`Move ${item.name} up`}
      moveDownLabel={`Move ${item.name} down`}
      first={index === 0}
      last={index === items.length - 1}
      onMoveUp={() => move(index, index - 1)}
      onMoveDown={() => move(index, index + 1)}
    >
      {item.name}
    </SortableListItem>
  {/each}
</SortableList>
<p role="status">{announcement}</p>
```

## Keyboard Interactions

- Tab: move to each item's move-up and move-down buttons
- Enter or Space on a move button: move the item one place; focus stays on that button, so pressing again keeps moving it

## ARIA

- A native `<ol>` named by `label`, so the position of each item is announced
- Each item's move buttons are native buttons whose names say which item they move
- At an end, the button that cannot move is `aria-disabled="true"`, not `disabled`, so it keeps focus
- No live region is built in: announce the new position with `status`, in the consumer's words

## When to Use

- Asking a person to put a short list in order: priorities, a running order, ranked choices.
- **Prominence:** inline, part of a form or a page's content.

## When Not to Use

- Moving items between groups: use `transfer-list` or `kanban-board`.
- A long list: offer a "position" field instead, or sort by a column.
- **Misuse:** dragging as the only way to reorder (WCAG 2.5.7).

## Headless

This headless component renders <li>. It ships no CSS and no text.

## Styles

The consumer provides all CSS styling. Hooks: `.sortable-list`, `.sortable-list-item`, `.sortable-list-item-up`, `.sortable-list-item-down`, `[aria-disabled="true"]`.

## Testing

- The list is an `<ol>` named by `label`; each item an `<li>` with two named buttons
- A move button reports (or, server-rendered, moves) the item and keeps focus; an `aria-disabled` one does nothing

## Known limitations

- Not yet checked with a screen reader.
- No dragging: a consumer can add pointer dragging on top, as long as the buttons stay.
- The new position is not announced by the component; pair it with `status` and say it in the consumer's language (WCAG 4.1.3).
- Without `moveFirstLabel` and `moveLastLabel`, moving an item to the top of a long list takes a press per place; give both for a long list.

### Disabled controls

At an end the move button is `aria-disabled="true"` and does nothing; it is never `disabled`, which would drop focus from the button just used.

## References

- AGENTS/headless.md
- WCAG 2.2, 2.5.7 Dragging Movements: https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements

---

Lily™ and Lily Design System™ are trademarks.
