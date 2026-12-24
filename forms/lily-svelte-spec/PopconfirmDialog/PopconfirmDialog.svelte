<script lang="ts">
    // PopconfirmDialog component
    //
    // A popover dialog with confirm and cancel buttons. Renders an alertdialog
    // with required title and button labels. Generates stable id values for
    // aria-labelledby and aria-describedby.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   open — boolean, default false. Whether the dialog is open.
    //   title — string, REQUIRED. Dialog heading text.
    //   description — string, optional. Body text.
    //   confirmLabel — string, REQUIRED. Confirm button text.
    //   cancelLabel — string, REQUIRED. Cancel button text.
    //   onconfirm — (event: MouseEvent) => void, optional.
    //   oncancel — (event: MouseEvent) => void, optional.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <PopconfirmDialog
    //     open={isOpen}
    //     title="Delete this item?"
    //     description="This cannot be undone."
    //     confirmLabel="Delete"
    //     cancelLabel="Cancel"
    //     onconfirm={confirm}
    //     oncancel={cancel}
    //   />
    //
    // Accessibility:
    //   - role="alertdialog" with aria-labelledby (title), aria-describedby
    //     (description, when present), and aria-modal="false" (popconfirm is
    //     not modal).
    //
    // Internationalization:
    //   - All user-facing strings come through props.
    //
    // Claude rules:
    //   - Headless: no styles.
    //   - title, confirmLabel, cancelLabel are REQUIRED.
    //   - ids come from `$props.id()`, so the server and the browser agree (P87-T8).
    //
    // References:
    //   - Ant Design Popconfirm: https://ant.design/components/popconfirm
    //   - WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/

    import { descriptionIds } from "../Field/composite-aria";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { popoverState } from "../Popover/popover.js";

    let {
        class: className = "",
        open = false,
        title,
        description = undefined,
        confirmLabel,
        cancelLabel,
        onconfirm = undefined,
        oncancel = undefined,
        ...restProps
    }: {
        /** CSS class appended to the base class */
        class?: string;
        /** Whether the dialog is open */
        open?: boolean;
        /** Dialog heading text (REQUIRED) */
        title: string;
        /** Body text */
        description?: string;
        /** Confirm button label (REQUIRED) */
        confirmLabel: string;
        /** Cancel button label (REQUIRED) */
        cancelLabel: string;
        /** Confirm handler */
        onconfirm?: (event: MouseEvent) => void;
        /** Cancel handler */
        oncancel?: (event: MouseEvent) => void;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "open"
        | "title"
        | "description"
        | "confirmLabel"
        | "cancelLabel"
        | "onconfirm"
        | "oncancel"
    > = $props();

    // Ids for aria-labelledby and aria-describedby from `$props.id()`: stable for the instance's lifetime and the same in the
    // server render and the browser, so hydration keeps the references (random ids differed, tasks.md P87-T8).

    const uid = $props.id();
    const titleId = `popconfirm-dialog-title-${uid}`;
    const descId = `popconfirm-dialog-description-${uid}`;
</script>

<!-- PopconfirmDialog.svelte -->
<div
    class={["popconfirm-dialog", className]}
    role="alertdialog"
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
        class="popconfirm-dialog-title"
        id={titleId}
    >
        {title}
    </h2>
    {#if description}
        <p
            class="popconfirm-dialog-description"
            id={descId}
        >
            {description}
        </p>
    {/if}
    <button
        class="popconfirm-dialog-cancel"
        type="button"
        onclick={oncancel}
    >
        {cancelLabel}
    </button>
    <button
        class="popconfirm-dialog-confirm"
        type="button"
        onclick={onconfirm}
    >
        {confirmLabel}
    </button>
</div>
