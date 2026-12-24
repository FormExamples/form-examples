<script lang="ts">
    // Editable component
    //
    // An inline-editable text component that toggles between a read-only display
    // and an input field for editing. The root is a <div class="editable">; in
    // display mode it holds a native <button type="button"> showing the value, and
    // in edit mode an <input type="text">. Pressing Enter confirms the edit and
    // Escape cancels it, reverting to the original value. Focus moves to the input
    // on edit, and back to the button on confirm or cancel.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   value — string, default "". Current text value; bindable.
    //   label — string, optional with a visible label. Accessible name for the editable control.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   editing — boolean, default false. Whether the component is in edit mode; bindable.
    //   disabled — boolean, default false. Whether editing is disabled.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <Editable label="Name" bind:value />
    //
    // Examples:
    //   <!-- Basic inline edit -->
    //   <Editable label="Name" bind:value />
    //
    //   <!-- With external editing state control -->
    //   <Editable label="Title" bind:value bind:editing />
    //
    // Keyboard:
    //   - Enter or Space (display mode): activate edit mode (the native button's own keys)
    //   - Enter (edit mode): confirm the edit and return to display mode
    //   - Escape (edit mode): cancel the edit and return to display mode
    //
    // Accessibility:
    //   - a native <button> in display mode: focusable, Enter and Space, no role to add
    //   - aria-label provides the accessible name in both modes; in display mode it starts with the visible value
    //   - the button is disabled when `disabled` is true
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses internal draft state to allow cancel without losing original value
    //   - Both value and editing support $bindable() two-way binding
    //
    // References:
    //   - WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

    import { compositeAria } from "../Field/composite-aria";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import { tick } from "svelte";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        value = $bindable(""),
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        editing = $bindable(false),
        disabled = false,
        ...restProps
    }: {
        /** Current text value. Bindable. */
        value?: string;
        /** Accessible label for the editable control. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** Whether the component is in edit mode. Bindable. */
        editing?: boolean;
        /** Whether editing is disabled. */
        disabled?: boolean;
    } & Omit<SvelteHTMLElements["div"], "value" | "label" | "editing" | "disabled"> = $props();

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));

    $effect(() =>
        warnMissingName(
            "Editable",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const uid = $props.id();
    // The button's name starts with its own value, so a visible label named by labelledBy is added to it, not put in its place.
    const buttonId = `editable-${uid}`;
    const fieldLabel = $derived(aria.name["aria-label"]);
    const fieldLabelledBy = $derived(aria.name["aria-labelledby"]);

    let draft = $derived(editing ? value : "");
    let input: HTMLInputElement | undefined = $state();
    let button: HTMLButtonElement | undefined = $state();

    // The element that had focus is removed by the switch, so focus follows the user to the element that replaces it.
    async function startEditing(event: MouseEvent) {
        if (event.defaultPrevented || disabled || button?.matches(":disabled")) return;
        draft = value;
        editing = true;
        await tick();
        input?.focus();
    }

    async function finish() {
        editing = false;
        await tick();
        button?.focus();
    }

    function confirm() {
        value = draft;
        void finish();
    }

    function cancel() {
        draft = value;
        void finish();
    }

    function onkeydown(event: KeyboardEvent) {
        if (
            disabled ||
            input?.matches(":disabled") ||
            event.defaultPrevented ||
            event.isComposing ||
            event.keyCode === 229
        )
            return;
        if (event.key === "Enter") {
            event.preventDefault();
            confirm();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancel();
        }
    }
</script>

<!-- Editable.svelte -->
<div
    class={["editable", className]}
    {...restProps}
    {...aria.wrapper}
>
    {#if editing}
        <input
            bind:this={input}
            class="editable-input"
            type="text"
            id={inputId}
            {...aria.control}
            bind:value={draft}
            defaultValue={value}
            use:syncIsolatedReset={(field) => (draft = field.value)}
            {disabled}
            {onkeydown}
        />
    {:else}
        <button
            bind:this={button}
            class="editable-button"
            type="button"
            id={value || fieldLabelledBy ? buttonId : (inputId ?? buttonId)}
            aria-labelledby={fieldLabelledBy ? `${buttonId} ${fieldLabelledBy}` : undefined}
            aria-describedby={aria.control["aria-describedby"]}
            aria-label={fieldLabel ? (value ? `${value}, ${fieldLabel}` : fieldLabel) : undefined}
            {disabled}
            onclick={startEditing}
        >
            {value}
        </button>
    {/if}
</div>
