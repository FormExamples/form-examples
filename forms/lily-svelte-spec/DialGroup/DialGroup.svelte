<script lang="ts">
    // DialGroup component
    //
    // A container that groups related dials (gauges or knobs). Renders a <div> with the `dial-group` hook.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Accessible name, rendered as aria-label on the root.
    //   children — Snippet, required. The dial components.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <DialGroup label="…">…</DialGroup>
    //
    // Examples:
    //   <DialGroup>…</DialGroup>
    //
    // Keyboard:
    //   - None -- not interactive; any interactive children handle their own keys
    //
    // Accessibility:
    //   - aria-label comes from `label` when given
    //   - The group name describes the set. Give each dial its own accessible name.
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //
    // References:
    //   - WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group

    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));
</script>

<!-- DialGroup.svelte -->
<div
    class={["dial-group", className]}
    role="group"
    {...restProps}
    aria-label={accessibleLabel}
>
    {@render children?.()}
</div>
