<script lang="ts">
    // RailNav component
    //
    // A named navigation rail: expanded (icons and labels) or compact (icons only). The state is data-state for theme
    // CSS; the labels stay in the DOM in both, so every accessible name stays the same.
    //
    // Keyboard:
    //   - Tab: the fold button, then each link
    //   - Enter / Space: the fold button folds or expands, and keeps focus
    //
    // Claude rules:
    //   - Headless: no styles
    //   - Routing, breakpoints and remembering the state are the consumer's

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    import { warnMissingName, warnMissingProp } from "../dev-warning";
    import { disclosureActivation } from "../Details/disclosure";
    import { revealWhenCompact } from "../tooltip-trigger.js";

    let {
        class: className = "",
        label,
        expanded = $bindable(true),
        collapsible = true,
        expandLabel = undefined,
        collapseLabel = undefined,
        icon = undefined,
        children,
        ...restProps
    }: {
        /** Accessible name of the navigation. */
        label: string;
        /** Labels shown beside the icons. Bindable. */
        expanded?: boolean;
        /** Whether to render the fold button. Set false where the rail never folds, such as inside a drawer. */
        collapsible?: boolean;
        /** The fold button's text while compact. */
        expandLabel?: string;
        /** The fold button's text while expanded. */
        collapseLabel?: string;
        /** Icon for the fold button. Decorative. */
        icon?: Snippet;
        /** The list of rail links. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["nav"],
        "label" | "expanded" | "collapsible" | "expandLabel" | "collapseLabel" | "icon" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "RailNav",
            label?.trim(),
            restProps["aria-label"]?.trim(),
            restProps["aria-labelledby"]?.trim(),
        ),
    );
    $effect(() => {
        if (!collapsible) return;
        const why = "The fold button has no name in that state (WCAG 4.1.2).";
        warnMissingProp("RailNav", "expandLabel", expandLabel?.trim(), why);
        warnMissingProp("RailNav", "collapseLabel", collapseLabel?.trim(), why);
    });

    let button = $state<HTMLButtonElement>();
    let tip = $state<HTMLDivElement>();
    $effect(() => {
        if (!button || !tip) return;
        const wired = revealWhenCompact(button, tip);
        return () => wired.destroy();
    });
    const toggleLabel = $derived(expanded ? collapseLabel : expandLabel);
</script>

<!-- RailNav.svelte -->
<nav
    class={["rail-nav", className]}
    aria-label={label}
    data-state={expanded ? "expanded" : "compact"}
    {...restProps}
>
    {#if collapsible && expandLabel?.trim() && collapseLabel?.trim()}
        <button
            bind:this={button}
            type="button"
            class="rail-nav-toggle"
            onclick={() => (expanded = !expanded)}
            {...disclosureActivation(restProps["aria-disabled"])}
        >
            {#if icon}<span
                    class="rail-nav-toggle-icon"
                    aria-hidden="true">{@render icon()}</span
                >{/if}
            <span class="rail-nav-toggle-label">{toggleLabel}</span>
        </button>
        <div
            bind:this={tip}
            class="tooltip rail-nav-tooltip"
            popover="manual"
            aria-hidden="true"
        >
            {toggleLabel}
        </div>
    {/if}
    {@render children?.()}
</nav>
