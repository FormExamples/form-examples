<script lang="ts">
    // DontList component
    //
    // A list of discouraged actions or practices to avoid. Renders as a <ol> with
    // role="list" and an accessible label. Used in design system documentation,
    // guidelines, and instructional content to communicate what users should not do.
    // Paired with DoList to create do/don't guidance patterns.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. No default: the words are yours. Accessible name for the list.
    //   children — Snippet, required. List items, each should be an <li> element.
    //   ...restProps — additional HTML attributes spread onto the <ol> element.
    //
    // Syntax:
    //   <DontList label="Don't"><li>Avoid this</li></DontList>
    //
    // Examples:
    //   <!-- Basic don't list -->
    //   <DontList label="Don't">
    //     <li>Skip alt text</li>
    //     <li>Use only color for meaning</li>
    //   </DontList>
    //
    //   <!-- Custom label for internationalization -->
    //   <DontList label="Avoid">
    //     <li>Hard-code user-facing strings</li>
    //     <li>Rely on placeholder text as labels</li>
    //   </DontList>
    //
    // Keyboard:
    //   - None — passive container for list items
    //
    // Accessibility:
    //   - role="list" preserves list semantics even when CSS removes default styling
    //   - aria-label provides the accessible name
    //
    // Internationalization:
    //   - The label prop is required: the words are yours
    //   - All list item text comes through consumer-provided children
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Companion to DoList; typically used together
    //
    // References:
    //   - MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
    //   - WAI list role: https://www.w3.org/WAI/ARIA/apd/roles/list/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        /** Accessible name for the list. */
        label: string;
        /** List items. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["ul"], "label" | "children"> = $props();
</script>

<!-- DontList.svelte -->
<ul
    class={["dont-list", className]}
    role="list"
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</ul>
