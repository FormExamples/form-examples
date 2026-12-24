<script
    lang="ts"
    module
>
    export {
        activeSectionIndex,
        contentsLinkId,
        contentsLinks,
        contentsTarget,
    } from "../contents-nav-spy";
</script>

<script lang="ts">
    // ContentsNav component
    //
    // A headless navigation landmark for a table of contents. Renders a semantic
    // <nav> element with an accessible label. Designed to wrap a ContentsList and
    // ContentsListItem children. Commonly used at the top of documentation pages,
    // articles, or forms with multiple sections.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the navigation landmark (e.g., "Contents").
    //   children — Snippet, required. Typically a ContentsList component.
    //   spy — boolean, default false. Scrollspy: mark the link of the section currently in view.
    //   offset — number, default 0. Scrollspy activation line, in px below the top of `root`
    //     (set it to a fixed header's height, matching the targets' scroll-margin-top).
    //   root — HTMLElement | null, default null (the viewport). A scrolling element other than the viewport.
    //   current — string, default "true". The aria-current token set on the active link.
    //   active — string, bindable. The id of the section currently in view (spy only).
    //   onActiveChange — (id: string) => void, optional. Called when the active section changes.
    //   ...restProps — additional HTML attributes spread onto the <nav>.
    //
    // Scrollspy (spy): the links are the consumer's own `<a href="#id">` elements inside the nav. The
    //   active section is the last one whose top has passed the activation line; at the bottom of the
    //   scroll range the last section is active; before the first section, the first. The active link gets
    //   aria-current={current} and data-active; its ancestor <li>s get data-descendant-active. A click makes
    //   its link active at once and holds it until the scroll settles. Lily never animates or moves focus.
    //
    // Syntax:
    //   <ContentsNav label="Contents">
    //     <ContentsList>
    //       <ContentsListItem><a href="#section">Section</a></ContentsListItem>
    //     </ContentsList>
    //   </ContentsNav>
    //
    // Examples:
    //   <!-- Table of contents with multiple sections -->
    //   <ContentsNav label="On this page">
    //     <ContentsList>
    //       <ContentsListItem><a href="#introduction">Introduction</a></ContentsListItem>
    //       <ContentsListItem><a href="#usage">Usage</a></ContentsListItem>
    //       <ContentsListItem><a href="#examples">Examples</a></ContentsListItem>
    //     </ContentsList>
    //   </ContentsNav>
    //
    // Keyboard:
    //   - None — passive navigation container; keyboard navigation handled by anchor links within items
    //
    // Accessibility:
    //   - aria-label on <nav> provides an accessible name, distinguishing it from other nav regions
    //
    // Internationalization:
    //   - The label prop provides the accessible name; no hardcoded strings
    //   - All link text is provided by consumers through children
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Compound component: parent container for ContentsList and ContentsListItem children
    //
    // References:
    //   - WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
    //   - MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav

    import { startScrollspy } from "../contents-nav-spy";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        spy = false,
        offset = 0,
        root = null,
        current = "true",
        active = $bindable(""),
        onActiveChange,
        ...restProps
    }: {
        label: string;
        children: Snippet;
        spy?: boolean;
        offset?: number;
        root?: HTMLElement | null;
        current?: string;
        active?: string;
        onActiveChange?: (id: string) => void;
    } & Omit<
        SvelteHTMLElements["nav"],
        "label" | "children" | "spy" | "offset" | "root" | "current" | "active" | "onActiveChange"
    > = $props();

    let navEl: HTMLElement;
    let last = "";

    $effect(() => {
        if (!spy) {
            if (last) {
                last = "";
                active = "";
            }
            return;
        }
        return startScrollspy(navEl, {
            root,
            offset,
            current,
            onChange(id) {
                if (id === last) return;
                last = id;
                active = id;
                untrack(() => onActiveChange?.(id));
            },
            onClear() {
                last = "";
                active = "";
            },
        });
    });
</script>

<!-- ContentsNav.svelte -->
<nav
    bind:this={navEl}
    class={["contents-nav", className]}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</nav>
