<script lang="ts">
    // InlineEditForm component
    //
    // An inline edit form that wraps inline editing functionality in a <form> element,
    // providing submit and cancel semantics with keyboard support. The form is only
    // rendered when the editing prop is true. Useful for editing records in place,
    // such as updating profiles, renaming items, or modifying settings.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the form.
    //   editing — boolean, default false. Whether the form is in edit mode; bindable.
    //   onsubmit — (event: SubmitEvent) => void, default undefined. Callback when the form is submitted.
    //   oncancel — () => void, default undefined. Callback when editing is cancelled.
    //   closeOnSubmit — boolean, default true. With false, a submit leaves the form open and the caller decides when to
    //     close it: inline creation keeps it open for a fresh draft, and a rejected value keeps what was typed.
    //   children — Snippet, required. Form content (inputs, buttons, etc.).
    //   ...restProps — additional HTML attributes spread onto the <form> element.
    //
    // Syntax:
    //   <InlineEditForm label="Edit profile" bind:editing onsubmit={save}>
    //     <input name="name" />
    //     <button type="submit">Save</button>
    //   </InlineEditForm>
    //
    // Examples:
    //   <!-- Basic inline edit form -->
    //   <InlineEditForm label="Edit profile" bind:editing onsubmit={save}>
    //     <input name="name" value={name} />
    //     <button type="submit">Save</button>
    //   </InlineEditForm>
    //
    //   <!-- With cancel callback and cancel button -->
    //   <InlineEditForm label="Rename item" bind:editing onsubmit={rename} oncancel={revert}>
    //     <input name="title" value={title} />
    //     <button type="submit">OK</button>
    //     <button type="button" onclick={() => editing = false}>Cancel</button>
    //   </InlineEditForm>
    //
    // Keyboard:
    //   - Enter: submits the form (native behavior), exits edit mode, calls onsubmit
    //   - Escape: cancels editing, exits edit mode, calls oncancel
    //
    // Accessibility:
    //   - aria-label provides the accessible name for the form
    //   - tabindex="-1" allows programmatic focus management
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //   - All button and input labels come from consumer-provided children
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Form is removed from DOM when editing is false
    //   - Uses $bindable() on editing for two-way state binding
    //   - Calls event.preventDefault() on submit for consumer-controlled save logic
    //
    // References:
    //   - WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        editing = $bindable(false),
        onsubmit = undefined,
        oncancel = undefined,
        closeOnSubmit = true,
        children,
        ...restProps
    }: {
        /** Accessible name for the form. */
        label: string;
        /** Whether the form is in edit mode. Bindable. */
        editing?: boolean;
        /** Called when form is submitted. */
        onsubmit?: (event: SubmitEvent & { currentTarget: HTMLFormElement }) => void;
        /** Called when editing is cancelled. */
        oncancel?: () => void;
        /**
         * Whether a submit leaves edit mode (default). With false the form stays open and `editing` is the caller's to
         * change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed
         * (the Roadmaps tracker's "InlineCreateForm", tasks.md P96-T16).
         */
        closeOnSubmit?: boolean;
        /** Form content. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["form"],
        "label" | "editing" | "onsubmit" | "oncancel" | "closeOnSubmit" | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "InlineEditForm",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    function handleSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (closeOnSubmit) editing = false;
        onsubmit?.(event);
    }

    function handleKeydown(event: KeyboardEvent & { currentTarget: HTMLFormElement }) {
        restProps.onkeydown?.(event);
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            editing = false;
            oncancel?.();
        }
    }
</script>

<!-- InlineEditForm.svelte -->
{#if editing}
    <form
        class={["inline-edit-form", className]}
        aria-label={label}
        tabindex="-1"
        onsubmit={handleSubmit}
        {...restProps}
        onkeydown={handleKeydown}
    >
        {@render children?.()}
    </form>
{/if}
