<script lang="ts">
    // Dialog component
    //
    // A modal or non-modal dialog that overlays the main interface to communicate
    // information or prompt users for input. Uses the native <dialog> element with
    // conditional rendering. Common use cases include confirmations, alerts, forms,
    // settings, and any interaction requiring focused user attention.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   open — boolean, default false. Whether the dialog is visible; bindable.
    //   label — string. Accessible name for the dialog. Required unless aria-labelledby names it from a visible
    //     heading inside it; an empty label renders no aria-label.
    //   modal — boolean, default true. Whether the dialog behaves as a modal.
    //   dismissible — boolean, default true. When false, Escape and the native cancel request leave the dialog open,
    //     for a mandatory action such as a refresh or sign-in; the caller closes it by setting open to false. (A browser
    //     may still close a modal on a second Escape with no user activation between; onclose keeps open in step.)
    //   children — Snippet, required. Dialog body content.
    //   ...restProps — additional HTML attributes spread onto the <dialog> element.
    //
    // Syntax:
    //   <Dialog label="Confirm" bind:open>Content here</Dialog>
    //
    // Examples:
    //   <!-- Confirmation dialog -->
    //   <Dialog label="Confirm action" bind:open={showDialog}>
    //     <p>Are you sure you want to proceed?</p>
    //     <button onclick={() => showDialog = false}>Cancel</button>
    //     <button onclick={() => { handleConfirm(); showDialog = false; }}>Confirm</button>
    //   </Dialog>
    //
    //   <!-- Non-modal dialog -->
    //   <Dialog label="Notification" bind:open={showNotice} modal={false}>
    //     <p>Your file has been saved.</p>
    //   </Dialog>
    //
    // Keyboard:
    //   - Escape: closes the dialog by setting open to false, unless dismissible is false
    //
    // Accessibility:
    //   - role="dialog" provided natively by the <dialog> element
    //   - aria-label provides the accessible name
    //   - aria-modal="true" when modal prop is true, indicating focus trap
    //   - tabindex="-1" allows the dialog to receive focus for keyboard events
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses $bindable() on open for two-way state binding
    //   - Dialog is removed from DOM entirely when open is false
    //   - Uses .showModal() via modalDialog when modal is true (falling back to open attribute when unavailable)
    //
    // References:
    //   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
    //   - MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
    //   - WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";
    import { backdropDismiss, modalDialog, popupTakesEscape, type FocusTarget } from "./modal.js";

    let {
        class: className = "",
        open = $bindable(false),
        label,
        modal = true,
        dismissible = true,
        initialFocus = undefined,
        returnFocus = undefined,
        closeOnBackdrop = false,
        children,
        ...restProps
    }: {
        /** Whether the dialog is visible. Bindable. */
        open?: boolean;
        /** Accessible name for the dialog. Required unless aria-labelledby names it. */
        label?: string;
        /** Whether the dialog is modal. */
        modal?: boolean;
        /** When false, Escape and the native cancel request do not close it. */
        dismissible?: boolean;
        /** Where focus goes on opening, instead of the first focusable element (the Roadmaps audit, 2026-12-16). */
        initialFocus?: FocusTarget;
        /** Where focus goes on closing, instead of the element that opened it. */
        returnFocus?: FocusTarget;
        /**
         * When true, a click on the backdrop of a modal dialog closes it, as Escape does (and not when `dismissible` is
         * false). Off by default: a stray click must not lose what the person typed (tasks.md P85-T16).
         */
        closeOnBackdrop?: boolean;
        /** Dialog content. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["dialog"],
        | "open"
        | "label"
        | "modal"
        | "dismissible"
        | "initialFocus"
        | "returnFocus"
        | "closeOnBackdrop"
        | "children"
    > = $props();

    $effect(() =>
        warnMissingName("Dialog", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    function onkeydown(event: KeyboardEvent) {
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget as Element)
        ) {
            event.preventDefault();
            if (dismissible) open = false;
        }
    }
    function oncancel(event: Event) {
        event.preventDefault();
        if (dismissible) open = false;
    }
    // A dialog taken out of the page (replaced by another, or its {#if} ended) closes asynchronously: its late close
    // event must not reach the binding, which by then may belong to a dialog the caller has just opened.
    function onclose(event: Event) {
        if (!(event.currentTarget as Element).isConnected) return;
        open = false;
    }
</script>

<!-- Dialog.svelte -->
{#if open}
    <!-- A modal dialog is opened by `showModal()` (see modal.ts), so the `open` attribute is only rendered for a
         non-modal one, and never as open={undefined}: with the rest props spread, Svelte re-applies every attribute on an
         update, and an undefined one would remove the open attribute the browser set, closing the dialog; the keydown and cancel handlers keep `open` in step with a native Escape or `<form method="dialog">`. -->
    <dialog
        class={["dialog", className]}
        {...modal ? {} : { open: true }}
        tabindex="-1"
        aria-label={label || undefined}
        aria-modal={modal || undefined}
        use:modalDialog={{ modal, initialFocus, returnFocus }}
        use:backdropDismiss={{
            enabled: closeOnBackdrop && dismissible,
            close: () => (open = false),
        }}
        {onkeydown}
        {oncancel}
        {onclose}
        {...restProps}
    >
        {@render children?.()}
    </dialog>
{/if}
