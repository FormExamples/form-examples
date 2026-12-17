<script lang="ts">
    // SortableList component
    //
    // an ordered list the person can reorder with move up and move down buttons, without dragging. An <ol> named by label, holding SortableListItem children; the consumer owns the order and moves an
    // item when its onMoveUp or onMoveDown is called. See components/sortable-list/AGENTS.md.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        /** The list's name. */
        label: string;
        /** The SortableListItem children, in order. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["ol"], "label" | "children"> = $props();

    $effect(() =>
        warnMissingName(
            "SortableList",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );
</script>

<!-- SortableList.svelte -->
<ol
    class={["sortable-list", className]}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</ol>
