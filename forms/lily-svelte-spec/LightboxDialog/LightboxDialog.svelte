<script lang="ts">
    // LightboxDialog component
    //
    // A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons
    // for a gallery. While open it renders a native <dialog> opened with showModal() (see ../Dialog/modal.ts), so the
    // page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only
    // report: the consumer swaps the picture and the label.
    //
    // Props:
    //   label, closeLabel — string, required.
    //   open — boolean, bindable.
    //   previousLabel, nextLabel — string, optional; each adds a button.
    //   onPrevious, onNext — () => void, optional.
    //   children — the picture. caption — Snippet, optional.
    //
    // Keyboard: Escape closes; ArrowLeft and ArrowRight are previous and next, swapped in right-to-left.
    //
    // References:
    //   - WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";
    import { modalDialog, dialogDismissHandlers } from "../Dialog/modal.js";

    let {
        class: className = "",
        label,
        closeLabel,
        open = $bindable(false),
        previousLabel = undefined,
        nextLabel = undefined,
        onPrevious = undefined,
        onNext = undefined,
        children,
        caption = undefined,
        ...restProps
    }: {
        /** The dialog's name. */
        label: string;
        /** The close button's text. */
        closeLabel: string;
        /** The dialog is open. Bindable. */
        open?: boolean;
        /** A previous button with this text. */
        previousLabel?: string;
        /** A next button with this text. */
        nextLabel?: string;
        /** Show the previous picture. */
        onPrevious?: () => void;
        /** Show the next picture. */
        onNext?: () => void;
        /** The picture. */
        children: Snippet;
        /** The caption. */
        caption?: Snippet;
    } & Omit<
        SvelteHTMLElements["dialog"],
        | "label"
        | "closeLabel"
        | "open"
        | "previousLabel"
        | "nextLabel"
        | "onPrevious"
        | "onNext"
        | "children"
        | "caption"
    > = $props();

    $effect(() =>
        warnMissingName(
            "LightboxDialog",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const dismissHandlers = dialogDismissHandlers(
        () => restProps,
        () => (open = false),
        undefined,
        navigate,
    );

    const hasPrevious = $derived(Boolean(previousLabel?.trim()));
    const hasNext = $derived(Boolean(nextLabel?.trim()));

    function navigate(event: KeyboardEvent) {
        if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Preserve cursor movement in captions and keyboard navigation in embedded controls.
        if (
            event
                .composedPath()
                .some((node) =>
                    (node as Element).matches?.(
                        'input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[role="spinbutton"],[role="combobox"]',
                    ),
                )
        )
            return;
        const dialog = event.currentTarget as HTMLDialogElement;
        const rtl = dialog.ownerDocument.defaultView?.getComputedStyle(dialog).direction === "rtl";
        const forward = (event.key === "ArrowRight") !== rtl;
        if (forward && hasNext) {
            event.preventDefault();
            onNext?.();
        } else if (!forward && hasPrevious) {
            event.preventDefault();
            onPrevious?.();
        }
    }
</script>

<!-- LightboxDialog.svelte -->
{#if open}
    <dialog
        class={["lightbox-dialog", className]}
        aria-label={label}
        aria-modal="true"
        tabindex="-1"
        use:modalDialog={true}
        {...restProps}
        {...dismissHandlers}
    >
        <button
            type="button"
            class="lightbox-dialog-close"
            onclick={() => (open = false)}>{closeLabel}</button
        >
        <figure class="lightbox-dialog-figure">
            {@render children?.()}
            {#if caption}
                <figcaption class="lightbox-dialog-caption">{@render caption()}</figcaption>
            {/if}
        </figure>
        {#if hasPrevious}
            <button
                type="button"
                class="lightbox-dialog-previous"
                onclick={() => onPrevious?.()}>{previousLabel}</button
            >
        {/if}
        {#if hasNext}
            <button
                type="button"
                class="lightbox-dialog-next"
                onclick={() => onNext?.()}>{nextLabel}</button
            >
        {/if}
    </dialog>
{/if}
