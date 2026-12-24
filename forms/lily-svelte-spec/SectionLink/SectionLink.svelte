<script lang="ts">
    // SectionLink component
    //
    // A link to a section of the page. Renders an <a> with the `section-link` hook; `href` defaults to
    // #top, so pass the real section anchor.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Optional accessible name for the link.
    //   href — string, default "#top". The link target.
    //   children — Snippet, required. The content.
    //   ...restProps — additional HTML attributes spread onto the root <a>.
    //
    // Syntax:
    //   <SectionLink href="#section">…</SectionLink>
    //
    // Examples:
    //   <SectionLink href="#methods">Methods</SectionLink>
    //
    // Keyboard:
    //   - Tab: moves focus onto the link
    //   - Enter: follows the link (native browser behaviour)
    //
    // Accessibility:
    //   - A native <a href> uses the link text as its default name
    //   - When adding context with `label`, include the visible text
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //
    // References:
    //   - MDN <a>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a

    import type { SvelteHTMLElements } from "svelte/elements";
    import { resolveLabel } from "../Label/resolve-label";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        href = "#top",
        children,
        ...restProps
    }: {
        label?: string;
        href?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["a"], "label" | "href" | "children"> = $props();
</script>

<!-- SectionLink.svelte -->
<a
    class={["section-link", className]}
    {href}
    {...restProps}
    aria-label={resolveLabel(label, restProps["aria-label"])}
>
    {@render children?.()}
</a>
