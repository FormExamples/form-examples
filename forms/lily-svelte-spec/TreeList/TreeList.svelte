<script
    module
    lang="ts"
>
    const treeContext = Symbol("TreeList");
</script>

<script lang="ts">
    // TreeList component
    //
    // A headless hierarchical list using the ARIA tree role with full keyboard
    // navigation. Renders an <ol> with role="tree" and manages focus movement
    // between tree items using ArrowDown/ArrowUp with wrapping, plus Home/End
    // to jump to first/last items. Commonly used for file browsers, organizational
    // charts, nested data displays, or any hierarchical structure.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the tree via aria-label.
    //   children — Snippet, required. Tree item elements with role="treeitem".
    //   ...restProps — additional HTML attributes spread onto the <ol>.
    //
    // Syntax:
    //   <TreeList label="File browser">...</TreeList>
    //
    // Examples:
    //   <!-- File browser tree view -->
    //   <TreeList label="File browser">
    //     <li role="treeitem" tabindex="0">Documents</li>
    //     <li role="treeitem" tabindex="-1">Photos</li>
    //     <li role="treeitem" tabindex="-1">Videos</li>
    //   </TreeList>
    //
    // Keyboard:
    //   - ArrowDown: move focus to the next tree item (wraps to first)
    //   - ArrowUp: move focus to the previous tree item (wraps to last)
    //   - Home: move focus to the first tree item
    //   - End: move focus to the last tree item
    //
    // Accessibility:
    //   - role="tree" identifies the container as a tree widget for hierarchical data
    //   - aria-label={label} provides an accessible name describing the tree
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Queries [role='treeitem'] descendants for keyboard navigation, skipping items inside a collapsed (aria-expanded=false) item
    //   - Maintains one tab stop across visible items
    //
    // References:
    //   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
    //   - WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree

    import type { SvelteHTMLElements } from "svelte/elements";
    import { hasContext, setContext, type Snippet } from "svelte";
    import { treeNavigation } from "./navigation";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        /** Accessible label. */
        label: string;
        /** Tree item elements. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["ol"], "label" | "children"> = $props();

    // Nested lists make up one keyboard path with their parent.
    const nested = hasContext(treeContext);
    setContext(treeContext, true);
    const { track, navigate } = treeNavigation(true);
</script>

<!-- TreeList.svelte -->
<ol
    class={["tree-list", className]}
    role={nested ? "group" : "tree"}
    aria-label={label}
    {...restProps}
    use:track
    onkeydown={(event) => {
        restProps.onkeydown?.(event);
        navigate(event);
    }}
>
    {@render children?.()}
</ol>
