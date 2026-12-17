<script lang="ts">
    // AlertDialog component
    //
    // A headless modal alert dialog for critical interactions that require user
    // acknowledgment before continuing. Uses the native HTML <dialog> element
    // with the ARIA alertdialog role. Distinguished from regular Dialog by the
    // alertdialog role, which signals to assistive technologies that the content
    // requires immediate attention.
    //
    // Common uses: confirming irreversible actions ("Delete this item?"),
    // warning about unsaved changes, or displaying critical error messages.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   open        — boolean, default false, bindable. Whether the dialog is visible.
    //   title       — string, required. Dialog heading, referenced by aria-labelledby.
    //   description — string, optional. Dialog message, referenced by aria-describedby.
    //   children    — Snippet, required. Action buttons and additional content.
    //   ...restProps — additional HTML attributes spread onto <dialog>.
    //
    // Syntax:
    //   <AlertDialog bind:open title="Confirm" description="Are you sure?">
    //     <button>Yes</button>
    //     <button>No</button>
    //   </AlertDialog>
    //
    // Examples:
    //   <!-- Confirmation dialog with description -->
    //   <AlertDialog bind:open={showDialog} title="Confirm Deletion"
    //     description="This action cannot be undone.">
    //     <button onclick={handleConfirm}>Yes, delete</button>
    //     <button onclick={handleCancel}>Cancel</button>
    //   </AlertDialog>
    //
    //   <!-- Simple acknowledgment dialog -->
    //   <AlertDialog bind:open={showAlert} title="Session Expired">
    //     <button onclick={() => showAlert = false}>OK</button>
    //   </AlertDialog>
    //
    // Keyboard:
    //   - Escape: closes the dialog (showModal(): the browser fires cancel; the component sets open to false)
    //   - Tab: stays inside the dialog (the browser traps it while the dialog is modal)
    //
    // Accessibility:
    //   - role="alertdialog" signals critical content requiring acknowledgment
    //   - aria-modal="true" indicates modal behavior to assistive technologies
    //   - aria-labelledby references the title element
    //   - aria-describedby references the description element (when present)
    //   - Conditionally rendered with {#if open} to remove from DOM when closed
    //
    // Internationalization:
    //   - Title and description come through props
    //   - Action buttons come through children snippet
    //   - No hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - The open prop must use $bindable() for two-way binding
    //   - Do not use heading elements; use <p><strong> for the title
    //   - Distinct from Dialog: use AlertDialog only for critical messages
    //
    // References:
    //   - WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog
    //   - WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { modalDialog, popupTakesEscape, type FocusTarget } from "../Dialog/modal.js";

    let {
        class: className = "",
        open = $bindable(false),
        title,
        description = undefined,
        headingLevel = undefined,
        dismissible = true,
        initialFocus = undefined,
        returnFocus = undefined,
        children,
        ...restProps
    }: {
        /** Whether the dialog is visible */
        open?: boolean;
        /** The dialog title for the heading and aria-labelledby */
        title: string;
        /** The dialog description/message for aria-describedby */
        description?: string;
        /**
         * Render the title as a heading of this level (`<h2>` for 2) instead of a paragraph, where the page's outline
         * should include it (the Roadmaps audit, 2026-12-16). The class and id are the same either way.
         */
        headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
        /**
         * When false, Escape and the native cancel request do not close it: for a decision that must be answered with
         * one of its buttons. Default true.
         */
        dismissible?: boolean;
        /** Where focus goes on opening; for a destructive action, the least destructive button (WAI-ARIA APG). */
        initialFocus?: FocusTarget;
        /** Where focus goes on closing, instead of the element that opened it. */
        returnFocus?: FocusTarget;
        /** The dialog action buttons and content */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["dialog"],
        | "open"
        | "title"
        | "description"
        | "headingLevel"
        | "dismissible"
        | "initialFocus"
        | "returnFocus"
        | "children"
    > = $props();

    // Generate unique IDs for ARIA references so multiple instances don't collide
    let uid = $props.id();
    let titleId = `alert-dialog-title-${uid}`;
    let descriptionId = `alert-dialog-description-${uid}`;
</script>

<!-- AlertDialog.svelte -->
{#if open}
    <dialog
        class={["alert-dialog", className]}
        use:modalDialog={{ modal: true, initialFocus, returnFocus }}
        onkeydown={(event) => {
            // An open popup inside takes the first Escape (tasks.md P76-T4).
            if (
                event.key === "Escape" &&
                !event.defaultPrevented &&
                !popupTakesEscape(event.currentTarget)
            ) {
                event.preventDefault();
                if (dismissible) open = false;
            }
        }}
        oncancel={(event) => {
            event.preventDefault();
            if (dismissible) open = false;
        }}
        onclose={(event) => {
            // A dialog already taken out of the page closes late; ignore it (P85-T19).
            if (event.currentTarget.isConnected) open = false;
        }}
        role="alertdialog"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        aria-modal="true"
        {...restProps}
    >
        <div class="alert-dialog-content">
            {#if headingLevel}
                <svelte:element
                    this={`h${headingLevel}`}
                    class="alert-dialog-title"
                    id={titleId}>{title}</svelte:element
                >
            {:else}
                <p
                    class="alert-dialog-title"
                    id={titleId}
                >
                    <strong>{title}</strong>
                </p>
            {/if}
            {#if description}
                <p
                    class="alert-dialog-description"
                    id={descriptionId}
                >
                    {description}
                </p>
            {/if}
            {@render children?.()}
        </div>
    </dialog>
{/if}
