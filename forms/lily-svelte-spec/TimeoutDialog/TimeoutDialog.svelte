<script lang="ts">
    // TimeoutDialog component
    //
    // A dialog warning that a session is about to time out. Renders a <dialog role="alertdialog"> with the
    // `timeout-dialog` hook that is always in the DOM and shown as a real modal (showModal) while `open`
    // is true; the countdown and the buttons are the consumer's.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Accessible name, rendered as aria-label on the root.
    //   open — boolean, default false; bindable. Opens the modal when true and closes it when false. Whenever the dialog
    //     closes itself (Escape, a <form method="dialog">, close()), open is written back to false, so the next warning
    //     opens it again (P0, 2026-12-15).
    //   onclose — function, optional. Called after open is set back to false.
    //   children — Snippet, required. The content.
    //   ...restProps — additional HTML attributes spread onto the root <dialog>.
    //
    // Syntax:
    //   <TimeoutDialog label="…" bind:open>…</TimeoutDialog>
    //
    // Examples:
    //   <TimeoutDialog label="Session about to expire" bind:open={warning}><p>You will be signed out in 2 minutes.</p><button onclick={stay}>Stay signed in</button></TimeoutDialog>
    //
    // Keyboard:
    //   - Escape: closes the modal (native <dialog> behaviour) and sets `open` back to false
    //   - Tab: stays inside the dialog while it is modal
    //
    // Accessibility:
    //   - role="alertdialog" with aria-label from `label`
    //   - showModal() makes the page behind inert, traps focus and returns focus to the opener on close
    //   - Where showModal is missing (jsdom, older browsers) it falls back to the open attribute without those guarantees
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Native first: a real <dialog>; the effect only syncs `open` with the element
    //
    // References:
    //   - WAI-ARIA alertdialog pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/
    //   - MDN <dialog>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { warnMissingName } from "../dev-warning";
    import { modalDialog, popupTakesEscape } from "../Dialog/modal.js";

    let {
        class: className = "",
        label = undefined,
        open = $bindable(false),
        onclose = undefined,
        dismissible = true,
        children,
        ...restProps
    }: {
        label?: string;
        open?: boolean;
        onclose?: (event: Event) => void;
        /**
         * When false, Escape does not close it: the person answers with one of its buttons, so the session is extended
         * or ended on purpose (the Roadmaps audit, 2026-12-16). Default true.
         */
        dismissible?: boolean;
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["dialog"],
        "label" | "open" | "onclose" | "dismissible" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "TimeoutDialog",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    // An open popup inside takes the first Escape (tasks.md P76-T4); without dismissible, Escape does nothing.
    function handleCancel(event: Event & { currentTarget: HTMLDialogElement }) {
        restProps.oncancel?.(event);
        if (event.target !== event.currentTarget || event.defaultPrevented) return;
        if (!dismissible || popupTakesEscape(event.currentTarget as Element))
            event.preventDefault();
    }

    // Always rendered, shown while `open` through the shared modal engine (Dialog/modal.ts; tasks.md P87-T14): a real
    // modal where the browser has showModal, focus moved in by script where it does not, focus back to what was focused
    // when it opened, and counted by isTopModal, so a form loading beneath the warning leaves focus in it.
    let el: HTMLDialogElement | undefined = $state(undefined);
    let shown: ReturnType<typeof modalDialog> | undefined;
    $effect(() => {
        if (open && !shown) shown = modalDialog(el!, true);
        else if (!open && shown) {
            shown.destroy();
            shown = undefined;
        }
    });
    $effect(() => () => {
        shown?.destroy();
        shown = undefined;
    });

    // Before, Escape closed the native dialog and left `open` true, so a later warning, which sets it true again, never
    // reopened it. A detached dialog's late close event is ignored, as in Dialog, and so is the one that arrives after
    // the next warning has already opened it again (tasks.md P86-T3): that warning stays.
    function handleClose(event: Event) {
        const dialog = event.currentTarget as HTMLDialogElement;
        if (event.target !== dialog || !dialog.isConnected || dialog.open) return;
        open = false;
        onclose?.(event);
    }
</script>

<!-- TimeoutDialog.svelte -->
<dialog
    class={["timeout-dialog", className]}
    role="alertdialog"
    aria-modal="true"
    tabindex="-1"
    aria-label={label || undefined}
    bind:this={el}
    onclose={handleClose}
    {...restProps}
    oncancel={handleCancel}
>
    {@render children?.()}
</dialog>
