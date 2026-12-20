<script lang="ts">
    // TreeMenu — a hierarchical tree menu with expandable branches.
    //
    // The root is a <ul role="tree"> named by `label`; the consumer supplies the
    // items, each an element with role="treeitem" and tabindex="-1" (one may be
    // tabindex="0" as the tab stop). The component moves focus between them.
    //
    // Keyboard:
    //   - ArrowDown / ArrowUp: next / previous tree item, wrapping at the ends
    //   - Home / End: first / last tree item
    //
    // No CSS, no default text: the label and the items are the consumer's.
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";
    import { treeNavigation } from "../TreeList/navigation";
    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        label: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["ul"], "label" | "children"> = $props();

    const { track, navigate } = treeNavigation(false);

    $effect(() =>
        warnMissingName("TreeMenu", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
</script>

<!-- TreeMenu.svelte -->
<ul
    class={["tree-menu", className]}
    role="tree"
    aria-label={label}
    tabindex="-1"
    {...restProps}
    use:track
    onkeydown={(event) => {
        restProps.onkeydown?.(event);
        navigate(event);
    }}
>
    {@render children?.()}
</ul>
