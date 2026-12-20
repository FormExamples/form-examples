<script lang="ts">
    // Coachmark component
    //
    // An anchored popover that spotlights and explains a single feature.
    // Renders a `<div>` with `role="dialog"` and `aria-modal="false"`.
    // The dialog is labelled by an internal heading and (optionally)
    // described by an internal paragraph; both ids are auto-generated.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   open — boolean, default false. Whether the coachmark is visible.
    //   title — string, REQUIRED. Heading text.
    //   description — string, optional. Body text.
    //   dismissLabel — string, REQUIRED. aria-label for the dismiss button.
    //   onDismiss — () => void, optional. Dismiss click handler.
    //
    // Syntax:
    //   <Coachmark
    //       open={visible}
    //       title="New feature"
    //       description="Try the new dashboard."
    //       dismissLabel="Dismiss"
    //       onDismiss={hide}
    //   />
    //
    // Accessibility:
    //   - role="dialog" with aria-modal="false" (non-modal popover dialog)
    //   - aria-labelledby points at the heading
    //   - aria-describedby points at the description (when provided)
    //   - closed, it is display: none (popover="manual", or the hidden attribute where the Popover API is missing), so out of the AT tree
    //
    // Internationalization:
    //   - All user-facing strings via props
    //
    // References:
    //   - Adobe Spectrum Coachmark: https://spectrum.adobe.com/page/coach-mark/
    //   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

    import { descriptionIds } from "../Field/composite-aria";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { popoverState } from "../Popover/popover.js";

    let {
        class: className = "",
        open = false,
        title,
        description = undefined,
        dismissLabel,
        onDismiss = undefined,
        ...restProps
    }: {
        class?: string;
        /** Whether the coachmark is visible */
        open?: boolean;
        /** Heading text (REQUIRED) */
        title: string;
        /** Body text */
        description?: string;
        /** Accessible label for dismiss (REQUIRED) */
        dismissLabel: string;
        /** Dismiss click handler */
        onDismiss?: () => void;
    } & Omit<
        SvelteHTMLElements["div"],
        "class" | "open" | "title" | "description" | "dismissLabel" | "onDismiss"
    > = $props();

    const uid = $props.id();
    const titleId = `coachmark-title-${uid}`;
    const descId = `coachmark-desc-${uid}`;
</script>

<!-- Coachmark.svelte -->
<div
    class={["coachmark", className]}
    role="dialog"
    aria-modal="false"
    aria-labelledby={titleId}
    popover="manual"
    use:popoverState={open}
    {...restProps}
    aria-describedby={descriptionIds(
        description ? descId : undefined,
        restProps["aria-describedby"],
    )}
>
    <h2
        class="coachmark-title"
        id={titleId}
    >
        {title}
    </h2>
    {#if description}
        <p
            class="coachmark-description"
            id={descId}
        >
            {description}
        </p>
    {/if}
    <button
        class="coachmark-dismiss"
        type="button"
        aria-label={dismissLabel}
        onclick={onDismiss}>×</button
    >
</div>
