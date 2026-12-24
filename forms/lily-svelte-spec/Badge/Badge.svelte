<script lang="ts">
    // Badge component
    //
    // A headless inline badge for displaying status indicators, counts, or
    // short labels. Renders as a <span>, a live region only with live, and
    // data-type for consumer styling. Commonly used for notification counts,
    // "New" labels, status pills, and category tags.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   type     — "default" | "info" | "success" | "warning" | "error",
    //              default "default". Semantic variant exposed as data-type.
    //   live     — boolean, default false. true makes it a polite live region, role="status", announcing a change
    //              of its content; leave it off for a static badge or tag. A live region only when `live` is set (tasks.md P85-T5): a list of static tags must not be a live region per tag.
    //              Not live, a `label` names it as role="img" (aria-label is not allowed on a plain span); with neither, a plain span.
    //   label    — string, optional. Accessible label for screen readers
    //              when badge text alone is insufficient (e.g., "3 unread messages").
    //   children — Snippet, required. The badge content (text, number, etc.).
    //   ...restProps — additional HTML attributes spread onto <span>.
    //
    // Syntax:
    //   <Badge>New</Badge>
    //   <Badge label="3 unread messages">3</Badge>
    //
    // Examples:
    //   <!-- Simple text badge -->
    //   <Badge>New</Badge>
    //
    //   <!-- Count badge with accessible context -->
    //   <Badge label="3 unread messages">3</Badge>
    //
    //   <!-- Warning badge -->
    //   <Badge type="warning">Alert</Badge>
    //
    //   <!-- Error badge with custom attributes -->
    //   <Badge type="error" data-testid="error-badge">Failed</Badge>
    //
    // Keyboard: None — badges are display-only, not interactive.
    //
    // Accessibility:
    //   - role="status" only with live (screen readers announce changes); role="img" when labelled and not live
    //   - aria-label provides additional context beyond the visible text
    //   - data-type exposes variant for consumer styling (not for assistive tech)
    //
    // Internationalization:
    //   - All text comes through children snippet and label prop
    //   - No hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Set live for a dynamic badge (a count that changes); a static badge is not a live region
    //   - data-type is for styling hooks, not semantics
    //   - Do not add icons or colors; consumer provides visual treatment
    //
    // References:
    //   - WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status

    import { badgeName } from "./badge-name";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        type = "default",
        label = undefined,
        live = false,
        children,
        ...restProps
    }: {
        /** Badge variant for semantic meaning */
        type?: "default" | "info" | "success" | "warning" | "error";
        /** Accessible label for screen readers */
        label?: string;
        /** A polite live region (role="status") that announces a change of its content */
        live?: boolean;
        /** The badge content (text, number, etc.) */
        children: Snippet;
    } & Omit<SvelteHTMLElements["span"], "type" | "label" | "live" | "children"> = $props();
    const accessible = $derived(
        badgeName(label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
</script>

<!-- Badge.svelte -->
<span
    class={["badge", className]}
    role={live ? "status" : accessible.named ? "img" : undefined}
    data-type={type}
    {...restProps}
    aria-label={accessible.name}
    aria-labelledby={accessible.reference}
>
    {@render children?.()}
</span>
