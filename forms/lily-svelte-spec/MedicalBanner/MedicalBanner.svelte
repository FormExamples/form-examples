<script lang="ts">
    // MedicalBanner component
    //
    // A headless medical banner for displaying prominent medical information
    // messages at the top of a page. Renders as a <div role="region"> with
    // aria-live={live}, data-type for variants, and data-context="medical".
    // Supports optional dismiss functionality. Commonly used for patient alerts,
    // clinical notifications, and medical record summaries.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name via aria-label.
    //   type — "info" | "success" | "warning" | "error", default "info".
    //   dismissible — boolean, default false.
    //   onclose — () => void, optional. Callback when dismissed.
    //   closeLabel — string, optional. Accessible label for dismiss button.
    //   children — Snippet, required. The banner content.
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <MedicalBanner label="Patient alerts">content</MedicalBanner>
    //
    // Keyboard:
    //   - Tab: Focus dismiss button (when dismissible)
    //   - Enter/Space: Dismiss the banner
    //
    // Accessibility:
    //   - role="region" for landmark identification
    //   - aria-live={live} for announcing content changes
    //   - data-context="medical" for medical context
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling

    import { disclosureActivation } from "../Details/disclosure";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName, warnMissingProp } from "../dev-warning";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        live = "polite",
        atomic = undefined,
        label,
        type = "info",
        dismissible = false,
        onclose = undefined,
        closeLabel = undefined,
        children,
        ...restProps
    }: {
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        label: string;
        type?: "info" | "success" | "warning" | "error";
        dismissible?: boolean;
        onclose?: () => void;
        closeLabel?: string;
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        "live" | "atomic" | "label" | "type" | "dismissible" | "onclose" | "closeLabel" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "MedicalBanner",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let visible = $state(true);

    $effect(() => {
        if (visible && dismissible)
            warnMissingProp(
                "MedicalBanner",
                "closeLabel",
                closeLabel?.trim(),
                "Provide a translated name to show the dismiss button.",
            );
    });

    function dismiss() {
        if (!visible || !dismissible || restProps.hidden) return;
        visible = false;
        onclose?.();
    }
</script>

<!-- MedicalBanner.svelte -->
{#if visible}
    <div
        class={["medical-banner", className]}
        role="region"
        aria-live={live}
        aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
        aria-label={label}
        data-type={type}
        data-context="medical"
        {...restProps}
    >
        {@render children?.()}
        {#if dismissible && closeLabel?.trim()}
            <button
                type="button"
                aria-label={closeLabel}
                {...disclosureActivation(restProps["aria-disabled"])}
                onclick={dismiss}
            ></button>
        {/if}
    </div>
{/if}
