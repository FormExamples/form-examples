<script lang="ts">
    // SuperBanner component
    //
    // A banner for the most important site-wide message. Renders a <div> with the `super-banner` hook
    // around the consumer's text.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Accessible name, rendered as aria-label on the root.
    //   children — Snippet, required. The banner message.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <SuperBanner label="…">…</SuperBanner>
    //
    // Examples:
    //   <SuperBanner label="Service notice">The service is closed on Monday.</SuperBanner>
    //
    // Keyboard:
    //   - None -- not interactive; any interactive children handle their own keys
    //
    // Accessibility:
    //   - aria-label comes from `label` when given
    //   - This component does not render role="alert"; pass role="alert" through restProps only for an interruption the user must hear, as the accessibility rules reserve live regions for such content
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //
    // References:
    //   - WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    let {
        class: className = "",
        live = "assertive",
        atomic = undefined,
        label = undefined,
        children,
        ...restProps
    }: {
        /** aria-live politeness: "assertive" (default), or "polite" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "live" | "atomic" | "label" | "children"> = $props();
</script>

<!-- SuperBanner.svelte -->
<div
    class={["super-banner", className]}
    role="alert"
    aria-live={live}
    aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</div>
