<script lang="ts">
    // FileTree component
    //
    // A headless hierarchical tree (folders and files) following the WAI-ARIA APG
    // tree pattern. The consumer supplies <li role="treeitem"> descendants, with a
    // nested <ul role="group"> inside each folder item and aria-expanded on folders.
    // The root owns the keyboard and a ROVING TABINDEX: exactly one visible item has
    // tabindex="0", all others -1. Opening/closing is done by toggling aria-expanded;
    // hiding a closed folder's group is consumer CSS.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name via aria-label.
    //   children — Snippet. The tree items.
    //   ...restProps — additional HTML attributes spread onto the root <ul>.
    //
    // Keyboard (focus on a treeitem):
    //   - ArrowDown / ArrowUp: next / previous visible item (clamped, no wrap)
    //   - ArrowRight: closed folder opens; open folder moves to first child
    //   - ArrowLeft: open folder closes; otherwise moves to the parent folder
    //   - Home / End: first / last visible item
    //   - * : expand all sibling folders at the focused level
    //   - Printable characters: typeahead on the item's own text
    //   - Enter / Space: activate (clicks the item)
    //
    // Accessibility:
    //   - role="tree" on the root; consumer supplies treeitem/group roles and aria-selected
    //
    // Claude rules:
    //   - Headless: no CSS; state is aria-expanded only; no events beyond native click
    import { attachFileTree } from "../file-tree-keys";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        /** Accessible label. */
        label: string;
        /** Tree item elements. */
        children?: Snippet;
    } & Omit<SvelteHTMLElements["ul"], "label" | "children"> = $props();

    $effect(() =>
        warnMissingName("FileTree", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
</script>

<!-- FileTree.svelte -->
<ul
    class={["file-tree", className]}
    role="tree"
    aria-label={label}
    {@attach attachFileTree}
    {...restProps}
>
    {@render children?.()}
</ul>
