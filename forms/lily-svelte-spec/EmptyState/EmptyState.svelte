<script lang="ts">
    // EmptyState component
    //
    // A headless container for the "nothing here yet" state of a list, table,
    // search or inbox. The consumer supplies the heading, explanation and action
    // as children; there is no icon and no default text.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. When given, the root becomes role="group" with this aria-label.
    //   children — Snippet. Heading, text, action.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Keyboard:
    //   - None; any action inside is a native control
    //
    // Accessibility:
    //   - role="group" + aria-label only when label is supplied; otherwise a plain <div>
    //   - Not a live region: use InfoState (role="status") for announced states
    //
    // Claude rules:
    //   - Headless: no CSS, no icon, no hardcoded strings
    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        /** Optional accessible name; adds role="group". */
        label?: string;
        /** Heading, text and action supplied by the consumer. */
        children?: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();
    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));
    const named = $derived(accessibleLabel || restProps["aria-labelledby"]?.trim());
</script>

<!-- EmptyState.svelte -->
<div
    class={["empty-state", className]}
    role={named ? "group" : undefined}
    {...restProps}
    aria-label={accessibleLabel}
>
    {@render children?.()}
</div>
