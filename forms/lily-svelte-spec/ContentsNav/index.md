# ContentsNav

A headless navigation landmark for a table of contents. It renders a semantic `<nav aria-label>` that wraps a `ContentsList` of `ContentsListItem` entries.

## What it is

ContentsNav is a Svelte 5 component that emits `<nav class="contents-nav ..." aria-label={label}>`. It does not render the list itself; compose it with `ContentsList` and `ContentsListItem` children.

## What it does

- Renders `<nav aria-label={label}>`.
- Renders children inside the nav.
- Spreads `restProps` onto the `<nav>`.

## When to use it

- At the top of documentation pages, articles, or long forms as an on-page jump list.
- Anywhere a distinct "Contents" landmark is useful for keyboard and screen-reader navigation.

## When not to use it

- For site-wide navigation — use `NavigationMenu`.
- For breadcrumbs — use `BreadcrumbNav`.
- For pagination — use `PaginationNav`.

## How to use it

Wrap a `ContentsList` that contains `ContentsListItem`s, each containing an anchor link.

## Props

| Prop             | Type                   | Default  | Description                                                                    |
| ---------------- | ---------------------- | -------- | ------------------------------------------------------------------------------ |
| `class`          | `string`               | `""`     | CSS class name appended to the base class.                                     |
| `label`          | `string`               | required | Accessible name (e.g. "Contents").                                             |
| `children`       | `Snippet`              | required | Typically a `ContentsList`.                                                    |
| `spy`            | `boolean`              | `false`  | Scrollspy: mark the link of the section currently in view.                     |
| `offset`         | `number`               | `0`      | Activation line in px below the top of `root`; set to a fixed header's height. |
| `root`           | `HTMLElement \| null`  | `null`   | A scrolling element other than the viewport.                                   |
| `current`        | `string`               | `"true"` | The `aria-current` token on the active link.                                   |
| `active`         | `string` (bindable)    | `""`     | The id of the section in view.                                                 |
| `onActiveChange` | `(id: string) => void` | —        | Called once per change.                                                        |
| `...restProps`   | `unknown`              | —        | Additional attributes spread onto the `<nav>`.                                 |

## Scrollspy

Set `spy` to highlight the table-of-contents entry for the section the reader is in. The links are your own
`<a href="#id">` elements inside the nav and the targets are the elements with those ids, so the list works as a
plain jump list without script.

Only links with a matching target in the same document or shadow root participate. A matching URL fragment takes priority until the first scroll. Modified clicks and links that download a file or open another window leave the current section alone. Turning off `spy` restores the original link attributes.

```svelte
<script lang="ts">
  import ContentsNav from "./ContentsNav.svelte";
  import ContentsList from "../ContentsList/ContentsList.svelte";
  import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";
</script>

<ContentsNav
  label="On this page"
  spy
  offset={64}
>
  <ContentsList>
    <ContentsListItem><a href="#introduction">Introduction</a></ContentsListItem>
    <ContentsListItem><a href="#usage">Usage</a></ContentsListItem>
  </ContentsList>
</ContentsNav>
```

- **Which section is current:** the last one whose top has passed the activation line (`offset` px below the top of `root`).
  At the bottom of the page the last section is current, so a short last section is not unreachable; above the first
  section, the first is.
- **What is set:** `aria-current` (default `"true"`) and `data-active` on that link, and `data-descendant-active` on each
  enclosing `<li>`, so a nested contents list can keep its parent open. Style the highlight with more than colour (WCAG 1.4.1).
- **Clicks:** the clicked link becomes current at once and stays so until the scroll settles, so a smooth scroll passing
  through other sections cannot move it.
- **Not done for you:** smooth scrolling (use CSS `scroll-behavior` inside `prefers-reduced-motion: no-preference`), a fixed
  header's offset (use `scroll-margin-top` on the targets and the same value for `offset`), moving focus, and updating the
  URL (use `onActiveChange` with `history.replaceState`).
- **No live region:** scrolling announces nothing, by design.

## Usage

```svelte
<script lang="ts">
  import ContentsNav from "./ContentsNav.svelte";
  import ContentsList from "../ContentsList/ContentsList.svelte";
  import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";
</script>

<ContentsNav label="On this page">
  <ContentsList>
    <ContentsListItem><a href="#introduction">Introduction</a></ContentsListItem>
    <ContentsListItem><a href="#usage">Usage</a></ContentsListItem>
    <ContentsListItem><a href="#examples">Examples</a></ContentsListItem>
  </ContentsList>
</ContentsNav>
```

```svelte
<script lang="ts">
  import ContentsNav from "./ContentsNav.svelte";
  import ContentsList from "../ContentsList/ContentsList.svelte";
  import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";

  const sections = [
    { id: "purpose", title: "Purpose" },
    { id: "scope", title: "Scope" },
    { id: "results", title: "Results" },
  ];
</script>

<ContentsNav label="Report contents">
  <ContentsList>
    {#each sections as s (s.id)}
      <ContentsListItem><a href={`#${s.id}`}>{s.title}</a></ContentsListItem>
    {/each}
  </ContentsList>
</ContentsNav>
```

```svelte
<script lang="ts">
  import ContentsNav from "./ContentsNav.svelte";
  import ContentsList from "../ContentsList/ContentsList.svelte";
  import ContentsListItem from "../ContentsListItem/ContentsListItem.svelte";
</script>

<ContentsNav label="Table of contents">
  <ContentsList>
    <ContentsListItem>
      <a href="#one">Chapter 1</a>
      <ContentsList>
        <ContentsListItem><a href="#one-a">1.a. Setup</a></ContentsListItem>
        <ContentsListItem><a href="#one-b">1.b. Running</a></ContentsListItem>
      </ContentsList>
    </ContentsListItem>
    <ContentsListItem><a href="#two">Chapter 2</a></ContentsListItem>
  </ContentsList>
</ContentsNav>
```

## Accessibility

- `<nav>` is a navigation landmark; `aria-label` distinguishes it from other nav landmarks.
- Keyboard navigation is provided by the inner anchor links.

## Related components

- `ContentsList` — ordered list inside this nav.
- `ContentsListItem` — individual entries.
- `BreadcrumbNav`, `PaginationNav`, `TreeNav` — other navigation variants.

---

Lily™ and Lily Design System™ are trademarks.

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.
