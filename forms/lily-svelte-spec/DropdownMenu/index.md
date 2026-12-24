# DropdownMenu

A menu-button component that toggles a list of actions below a trigger. Implements the WAI-ARIA menu-button pattern with arrow key navigation and Escape-to-close.

## What it is

The button controls an always-mounted `role="menu"` popover. Browsers without popovers use the `hidden` attribute.

## What it does

- A pointer click focuses the menu itself. Enter, Space, and ArrowDown open on the checked item or the first available item. ArrowUp opens on the last available item.
- Arrow keys wrap through enabled items. Home and End jump to the ends. Type a letter to find the next matching item.
- Escape or a choice returns focus to the trigger if focus is still in the menu. An action that focuses another control keeps focus there.
- Tab and Shift+Tab close the menu and move on from the trigger.
- Use `role="menuitem"`, `role="menuitemcheckbox"`, or `role="menuitemradio"` with `tabindex="-1"`. Give radio and checkbox items an `aria-checked` value.

## When to use it

- Row actions, overflow menus, settings menus.
- Context-sensitive option lists triggered by a visible button.
- Any pattern where a small list of actions lives behind a dropdown button.

## When not to use it

- For right-click or long-press menus. Use `ContextMenu` instead.
- For full-text command search. Use `Command`.
- For a list of selectable options that set a value. Use `Select`, `SelectWithExtras`, or `Listbox`.

## How to use it

Provide a `label` and children with `role="menuitem"` and `tabindex="-1"`.

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
  let open = $state(false);
</script>

<DropdownMenu
  label="Options"
  bind:open
>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Edit
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Duplicate
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Delete
  </button>
</DropdownMenu>
```

## Props

| Prop                | Type                             | Default     | Description                                                                                                                                       |
| ------------------- | -------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `class`             | `string`                         | `""`        | CSS class appended to the base class.                                                                                                             |
| `label`             | `string`                         | required    | Accessible name and visible text for the trigger.                                                                                                 |
| `open`              | `boolean`                        | `false`     | Whether the menu is open. Bindable.                                                                                                               |
| `subjectLabel`      | `string`                         | —           | Visible subject that names the menu and takes priority over other menu names.                                                                     |
| `menuLabel`         | `string`                         | `label`     | Menu name when it differs from the button name.                                                                                                   |
| `initialFocus`      | `"checked" \| "first"`           | `"checked"` | Keyboard opening preference.                                                                                                                      |
| `trigger`           | `Snippet`                        | —           | Button content in place of the label text.                                                                                                        |
| `triggerAttributes` | `HTMLButtonAttributes`           | —           | Button attributes. A disabled or `aria-disabled="true"` button cannot open the menu. Trigger handlers can cancel opening with `preventDefault()`. |
| `popupAttributes`   | `HTMLAttributes<HTMLDivElement>` | —           | Popup attributes. Cancel a key or click with `preventDefault()` to handle it yourself.                                                            |
| `children`          | `Snippet`                        | required    | Menu items.                                                                                                                                       |
| `...rest`           | `unknown`                        | —           | Additional HTML attributes on the wrapper `<div>`.                                                                                                |

## Usage

### 1. Basic dropdown

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
  let open = $state(false);
</script>

<DropdownMenu
  label="Options"
  bind:open
>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Edit
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Duplicate
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Delete
  </button>
</DropdownMenu>
```

### 2. With click handlers

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
  let menuOpen = $state(false);
  let action = $state("");
  function handle(name: string) {
    action = name;
  }
</script>

<DropdownMenu
  label="Actions"
  bind:open={menuOpen}
>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    onclick={() => handle("edit")}
  >
    Edit
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
    onclick={() => handle("delete")}
  >
    Delete
  </button>
</DropdownMenu>
<p role="status">{action}</p>
```

### 3. Controlled from outside

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
  let open = $state(false);
</script>

<button
  type="button"
  onclick={() => (open = !open)}>Toggle</button
>
<DropdownMenu
  label="More"
  bind:open
>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Export
  </button>
</DropdownMenu>
```

### 4. Row-scoped menu

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
  let rows = $state([{ name: "Draft" }, { name: "Notes" }]);
  let selected = $state("");
  function edit(row: { name: string }) {
    selected = row.name;
  }
  function remove(row: { name: string }) {
    rows = rows.filter((item) => item !== row);
  }
</script>

{#each rows as row}
  <DropdownMenu label={`Actions for ${row.name}`}>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      onclick={() => edit(row)}
    >
      Edit
    </button>
    <button
      type="button"
      role="menuitem"
      tabindex="-1"
      onclick={() => remove(row)}
    >
      Remove
    </button>
  </DropdownMenu>
{/each}
<p role="status">{selected}</p>
```

### 5. With many items and keyboard use

```svelte
<script lang="ts">
  import DropdownMenu from "./DropdownMenu.svelte";
</script>

<DropdownMenu label="View">
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Compact
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Comfortable
  </button>
  <button
    type="button"
    role="menuitem"
    tabindex="-1"
  >
    Spacious
  </button>
</DropdownMenu>
<!-- ArrowDown/Up cycle | Home/End jump | Escape closes -->
```

## Accessibility

- Implements the WAI-ARIA Menu Button pattern.
- `aria-haspopup`/`aria-expanded` on trigger; `role="menu"` on container.
- Keep menu items out of the page tab order with `tabindex="-1"`. Disabled, hidden, and inert items are skipped.

## Related components

- `Menu`, `MenuItem` — generic menu primitives.
- `ContextMenu`, `ContextMenuItem` — right-click/long-press menus.
- `MenuBar`, `MenuBarButton` — horizontal application menu bars.
- `Select`, `Combobox`, `Listbox` — selection widgets.

---

Lily™ and Lily Design System™ are trademarks.
