# BreadcrumbListItem

A single step in a breadcrumb trail. Renders a semantic `<li>`, with `data-current` applied when `current` is true to indicate the user's location.

## What it is

A headless Svelte 5 component. Category: breadcrumb-trail leaf, part of the BreadcrumbNav → BreadcrumbList → BreadcrumbListItem composition.

## What it does

- Renders `<li class="breadcrumb-list-item {className}" data-current={current ? "" : undefined}>`.
- Typically contains an `<a>` for ancestor pages or plain text for the current page.
- Spreads additional HTML attributes onto the `<li>`.

## When to use it

- Inside `BreadcrumbList` to represent each crumb.
- For both navigable ancestors and the current page.

## When not to use it

- Outside a breadcrumb trail — use a plain `<li>` or another list item variant (`ContentsListItem`, `PaginationListItem`).
- For single-screen step trackers — prefer a custom component or `TimelineList`.

## How to use it

Import `BreadcrumbListItem` from `./BreadcrumbListItem.svelte`. Put inside `BreadcrumbList`. Mark the last crumb with `current`.

## Props

- `class` — string, default `""`. CSS class appended to `breadcrumb-list-item`.
- `current` — boolean, default `false`. Sets `data-current` when true.
- `children` — `Snippet`, required. Crumb content (link or text).
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

Use `current` for the styling hook and `aria-current="page"` to identify the current destination to assistive technology. Put `aria-current` on just one element in the trail.

```svelte
<script lang="ts">
  import BreadcrumbListItem from "./BreadcrumbListItem.svelte";
  import BreadcrumbList from "../BreadcrumbList/BreadcrumbList.svelte";
  import BreadcrumbNav from "../BreadcrumbNav/BreadcrumbNav.svelte";
</script>

<BreadcrumbNav label="Breadcrumb">
  <BreadcrumbList>
    <BreadcrumbListItem><a href="/">Home</a></BreadcrumbListItem>
    <BreadcrumbListItem><a href="/support">Support</a></BreadcrumbListItem>
    <BreadcrumbListItem
      current
      aria-current="page">Contact us</BreadcrumbListItem
    >
  </BreadcrumbList>
</BreadcrumbNav>
```

### Change the current item

```svelte
<script lang="ts">
  import BreadcrumbListItem from "./BreadcrumbListItem.svelte";
  import BreadcrumbList from "../BreadcrumbList/BreadcrumbList.svelte";
  let path = $state("/about");
</script>

<BreadcrumbList>
  <BreadcrumbListItem
    current={path === "/about"}
    data-depth="2"
  >
    {#if path === "/about"}
      <span aria-current="page">About</span>
    {:else}
      <a href="/about">About</a>
    {/if}
  </BreadcrumbListItem>
</BreadcrumbList>
```

## Accessibility

- Implicit `listitem` role from `<li>`.
- `data-current` marks the current location for CSS and scripts; only applied when `current` is true. It is not announced: put `aria-current="page"` on the element inside (or pass it as a rest prop on the item) so assistive technology announces it.
- Keyboard interaction comes from contained links.

## Related components

- `BreadcrumbNav` — outer `<nav>`.
- `BreadcrumbList` — `<ol>` wrapper.
- `BreadcrumbLink` — styled link for breadcrumbs.
- `PaginationListItem`, `ContentsListItem`, `TreeListItem` — sibling list items.

---

Lily™ and Lily Design System™ are trademarks.
