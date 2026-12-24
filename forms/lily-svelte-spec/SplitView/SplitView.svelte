<script lang="ts">
    // SplitView component
    //
    // A two-panel resizable layout container with a draggable divider between
    // them. Renders a `<div>` with two `<section>` panels and either a custom
    // divider snippet or a default `<div role="separator">`.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label for the container.
    //   orientation — "horizontal" | "vertical", default "horizontal".
    //   primary — Snippet, REQUIRED. First panel content.
    //   secondary — Snippet, REQUIRED. Second panel content.
    //   divider — Snippet, optional. Custom divider content.
    //   splitPercent — number 0-100, default 50.
    //
    // Syntax:
    //   <SplitView label="Editor and preview">
    //       {#snippet primary()}…{/snippet}
    //       {#snippet secondary()}…{/snippet}
    //   </SplitView>
    //
    // Accessibility:
    //   - Default divider has role="separator", aria-orientation,
    //     aria-valuenow / aria-valuemin / aria-valuemax, tabindex="0".
    //
    // Internationalization:
    //   - All user-facing strings via props
    //
    // References:
    //   - WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { attachSplitView, splitterValue } from "../widget-keys";

    let {
        class: className = "",
        label,
        orientation = "horizontal",
        primary,
        secondary,
        divider = undefined,
        splitPercent = $bindable(50),
        onSplitChange = undefined,
        ...restProps
    }: {
        class?: string;
        /** Accessible label for the container (REQUIRED) */
        label: string;
        /** Orientation of the divider */
        orientation?: "horizontal" | "vertical";
        /** First panel content (REQUIRED) */
        primary: Snippet;
        /** Second panel content (REQUIRED) */
        secondary: Snippet;
        /** Custom divider content */
        divider?: Snippet;
        /** Initial split position as percentage (0-100) */
        splitPercent?: number;
        /** Called with each new position */
        onSplitChange?: (value: number) => void;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "label"
        | "orientation"
        | "primary"
        | "secondary"
        | "divider"
        | "splitPercent"
        | "onSplitChange"
    > = $props();

    const primaryId = $props.id();
    const percent = $derived(splitterValue(splitPercent));
    let rootEl = $state<HTMLElement>();
    let binding: ReturnType<typeof attachSplitView> | undefined;

    $effect(() => {
        binding = attachSplitView(rootEl!, {
            onChange(next) {
                splitPercent = next;
                onSplitChange?.(next);
            },
        });
        return binding;
    });

    // A stable snippet can replace its separator inside an if block.
    // Ignore changes within the panes, which may contain their own splitters.
    $effect(() => {
        if (!divider || !rootEl) return;
        const root = rootEl;
        const first = root.querySelector(":scope > .split-view-primary");
        const second = root.querySelector(":scope > .split-view-secondary");
        const changes = new MutationObserver((records) => {
            if (
                records.some(({ target }) => !first?.contains(target) && !second?.contains(target))
            ) {
                binding?.refresh();
            }
        });
        changes.observe(root, {
            childList: true,
            subtree: true,
            attributeFilter: ["role", "aria-valuenow"],
        });
        return () => changes.disconnect();
    });

    $effect(() => {
        // Reconcile after a bound percentage or a divider snippet changes.
        void percent;
        void divider;
        binding?.refresh();
    });
</script>

<!-- SplitView.svelte -->
<div
    bind:this={rootEl}
    class={["split-view", className]}
    role={label ? "group" : undefined}
    aria-label={label}
    data-orientation={orientation}
    data-split-percent={percent}
    {...restProps}
>
    <section
        class="split-view-primary"
        id={primaryId}
    >
        {@render primary()}
    </section>
    {#if divider}
        {@render divider()}
    {:else}
        <!-- svelte-ignore a11y_no_noninteractive_tabindex (a focusable separator is the WAI-ARIA window splitter pattern) -->
        <div
            class="split-view-divider"
            role="separator"
            aria-label={label}
            aria-controls={primaryId}
            aria-orientation={orientation}
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
            tabindex="0"
        ></div>
    {/if}
    <section class="split-view-secondary">
        {@render secondary()}
    </section>
</div>
