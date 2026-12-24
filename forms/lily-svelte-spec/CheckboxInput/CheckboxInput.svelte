<script lang="ts">
    // CheckboxInput component
    //
    // A minimal headless wrapper around the native HTML <input type="checkbox">
    // element. Unlike the Checkbox component which includes a wrapping <label>,
    // CheckboxInput uses aria-label for accessibility, giving consumers full control
    // over label placement and visual presentation. Ideal for custom layouts where
    // the label position, custom indicators, or complex form integration requires
    // consumer control.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   checked — boolean, default false, bindable. Whether the checkbox is checked.
    //   label — string, required. Accessible name applied via aria-label.
    //   disabled — boolean, default false. Whether the checkbox is disabled.
    //   required — boolean, default false. Whether the checkbox is required for form submission.
    //   name — string, optional. Form field name attribute.
    //   id — string, optional. Element id attribute.
    //   value — string, optional. Value attribute for form submission.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <CheckboxInput label="Accept terms" bind:checked />
    //
    // Examples:
    //   <!-- Checkbox with external label -->
    //   <CheckboxInput label="Subscribe to newsletter" bind:checked={subscribed} disabled={!hasEmail} />
    //
    //   <!-- Required checkbox in a form -->
    //   <CheckboxInput label="Required field" bind:checked required name="agree" value="yes" />
    //
    // Keyboard:
    //   - Space: Toggle the checkbox checked state (native browser behavior)
    //   - Tab: Move focus to and from the checkbox (native browser behavior)
    //
    // Accessibility:
    //   - aria-label provides an accessible name since there is no visible <label> element
    //   - Implicit checkbox role from <input type="checkbox">
    //
    // Internationalization:
    //   - Label text comes through the label prop; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses aria-label instead of <label> — consumer provides their own visible label
    //   - Uses $bindable() for two-way checked state binding
    //
    // References:
    //   - MDN checkbox input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
    //   - WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/

    import { resolveLabel } from "../Label/resolve-label";
    import { untrack } from "svelte";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        checked = $bindable(false),
        label,
        disabled = false,
        required = false,
        name = undefined,
        id = undefined,
        value = undefined,
        ...restProps
    }: {
        checked?: boolean;
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T6). */
        label?: string;
        disabled?: boolean;
        required?: boolean;
        name?: string;
        id?: string;
        value?: string;
    } & Omit<
        SvelteHTMLElements["input"],
        "checked" | "label" | "disabled" | "required" | "name" | "id" | "value"
    > = $props();

    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));

    const initialChecked = untrack(() => checked);

    // A <label for> or a wrapping <label> names it too: input.labels finds both (tasks.md P85-T6).
    let input: HTMLInputElement | undefined = $state();
    $effect(() => {
        return syncIsolatedReset(input!, (field) => (checked = field.checked), restProps.form)
            ?.destroy;
    });
    $effect(() =>
        warnMissingName(
            "CheckboxInput",
            accessibleLabel,
            restProps["aria-labelledby"]?.trim(),
            input?.labels?.length,
        ),
    );
</script>

<!-- CheckboxInput.svelte -->
<input
    class={["checkbox-input", className]}
    bind:this={input}
    bind:checked
    defaultChecked={initialChecked}
    {disabled}
    {required}
    {name}
    {id}
    {value}
    {...restProps}
    type="checkbox"
    aria-label={accessibleLabel}
/>
