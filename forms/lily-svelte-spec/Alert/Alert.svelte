<script lang="ts">
    // Alert component
    //
    // A headless alert for displaying important messages to the user, such as
    // warnings, errors, confirmations, or status updates. Renders a <div> with
    // ARIA live region attributes so screen readers announce content automatically.
    //
    // Supports severity types (info, success, warning, error) exposed via a
    // data-type attribute for consumer CSS styling. An optional heading is
    // rendered with <strong> emphasis without assuming a heading level.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   type     — "info" | "success" | "warning" | "error", default "info".
    //              Severity type exposed as data-type attribute.
    //   heading  — string, optional. Heading text rendered as <p><strong>, or as a real heading with headingLevel.
    //   headingLevel — 1 to 6, optional. Renders the heading as <h1>…<h6 class="alert-heading">, for a first-load panel
    //              that needs a page heading (tasks.md P85-T7).
    //   actions  — Snippet, optional. Actions after the message, such as a retry button, in <div class="alert-actions">.
    //   role     — "alert" | "status", default "alert". ARIA role:
    //              "alert" for assertive (immediate), "status" for polite.
    //   live     — "assertive" | "polite" | "off", optional. Overrides the
    //              default aria-live value derived from the role.
    //   children — Snippet, required. The alert content.
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <Alert>Message</Alert>
    //   <Alert type="error" heading="Error">Details here.</Alert>
    //
    // Examples:
    //   <!-- Simple info alert (default) -->
    //   <Alert>Something happened.</Alert>
    //
    //   <!-- Error alert with heading -->
    //   <Alert type="error" heading="Error">Something went wrong.</Alert>
    //
    //   <!-- Success notification -->
    //   <Alert type="success" heading="Saved">Your changes were saved.</Alert>
    //
    //   <!-- Polite status message -->
    //   <Alert role="status">Loading complete.</Alert>
    //
    //   <!-- Warning with custom attributes -->
    //   <Alert type="warning" data-testid="warn-alert">Check your input.</Alert>
    //
    // Keyboard: None — alerts are passive announcements, not interactive.
    //
    // Accessibility:
    //   - role="alert" with aria-live="assertive" for immediate announcements
    //   - role="status" with aria-live="polite" for less urgent messages
    //   - aria-atomic={atomic ? "true" : "false"} ensures the entire region is re-read on change
    //   - data-type exposes severity for consumer styling (not for assistive tech)
    //
    // Internationalization:
    //   - All text comes through children snippet and heading prop
    //   - No hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - <p><strong> for the heading by default; a heading element only when headingLevel asks for one
    //   - The live prop overrides the default; omit it to use role-based defaults
    //   - data-type is for styling hooks, not semantics
    //
    // References:
    //   - WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
    //   - WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert
    //   - WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        type = "info",
        heading = undefined,
        role = "alert",
        live = undefined,
        atomic = true,
        headingLevel = undefined,
        actions = undefined,
        children,
        ...restProps
    }: {
        /** The alert severity type */
        type?: "info" | "success" | "warning" | "error";
        /** Optional heading text for the alert */
        heading?: string;
        /** ARIA role: "alert" for assertive, "status" for polite */
        role?: "alert" | "status";
        /** ARIA live region politeness override */
        live?: "assertive" | "polite" | "off" | null;
        /** aria-atomic: true (default) reads the whole region on a change; false reads only what changed. */
        atomic?: boolean;
        /** Render the heading as <h1>…<h6 class="alert-heading"> (tasks.md P85-T7); without it, <p><strong>. */
        headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
        /** Actions after the message, such as a retry button, in <div class="alert-actions"> (tasks.md P85-T7). */
        actions?: Snippet;
        /** The alert content */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        "type" | "heading" | "role" | "live" | "atomic" | "headingLevel" | "actions" | "children"
    > = $props();

    // Default aria-live based on role if not explicitly set
    // The markup has no whitespace between the heading and the children: an empty alert stays empty, so a note added
    // later is announced (tasks.md P85-T5).
    // null keeps the role and leaves aria-live out, so a modal manager can hide the region (tasks.md P85-T5).
    let ariaLive = $derived(
        live === null ? undefined : (live ?? (role === "alert" ? "assertive" : "polite")),
    );
</script>

<!-- Alert.svelte -->
<div
    class={["alert", className]}
    {role}
    aria-live={ariaLive}
    aria-atomic={atomic ? "true" : "false"}
    data-type={type}
    {...restProps}
>
    {#if heading}{#if headingLevel}<svelte:element
                this={`h${headingLevel}`}
                class="alert-heading">{heading}</svelte:element
            >{:else}<p>
                <strong>{heading}</strong>
            </p>{/if}{/if}{@render children?.()}{#if actions}<div class="alert-actions">
            {@render actions()}
        </div>{/if}
</div>
