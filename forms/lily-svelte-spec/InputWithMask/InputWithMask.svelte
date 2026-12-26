<script lang="ts">
    // InputWithMask component
    //
    // A headless `<div>` wrapping a text input together with a decorative
    // mask display. The mask placeholder (e.g. `(___) ___-____`) is rendered
    // visually via a span with `aria-hidden="true"` so it does not pollute
    // the accessibility name; a visible label or aria-label names the input.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — accessible name when a visible label is absent.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   mask — string, REQUIRED. Format mask placeholder.
    //   value — bindable string, default "". Reset restores its initial value.
    //   placeholder — string, optional. HTML placeholder.
    //   disabled — boolean, default false.
    //   oninput — (event: Event) => void, optional. Native input handler.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <InputWithMask label="Phone" mask="(___) ___-____" />
    //
    // Accessibility:
    //   - Use label, inputId with a label element, or labelledBy.
    //   - The mask span is aria-hidden (decorative)
    //   - data-mask exposes the mask for consumer styling
    //
    // Internationalization:
    //   - Label and mask come from props (locale-aware mask is the consumer's job)
    //
    // Claude rules:
    //   - Headless: no styles
    //   - Supply a mask and an accessible name.

    import { untrack } from "svelte";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { inputReset } from "../Form/isolated-reset";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        mask,
        value = $bindable(""),
        placeholder = undefined,
        disabled = false,
        oninput = undefined,
        ...restProps
    }: {
        /** Optional CSS class appended to the base class */
        class?: string;
        /** Accessible name when a visible label is absent */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** Format mask placeholder (REQUIRED) */
        mask: string;
        /** Bindable input value */
        value?: string;
        /** HTML placeholder */
        placeholder?: string;
        /** Whether the input is disabled */
        disabled?: boolean;
        /** Native input handler */
        oninput?: (event: Event) => void;
    } & Omit<
        SvelteHTMLElements["div"],
        "class" | "label" | "mask" | "value" | "placeholder" | "disabled" | "oninput"
    > = $props();

    let field: HTMLInputElement;
    const initialValue = untrack(() => value);
    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));

    $effect(() =>
        warnMissingName(
            "InputWithMask",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );
</script>

<!-- InputWithMask.svelte -->
<div
    class={["input-with-mask", className]}
    data-mask={mask}
    {...restProps}
    {...aria.wrapper}
>
    <span
        class="input-with-mask-display"
        aria-hidden="true">{mask}</span
    >
    <input
        {@attach inputReset(null, (input) => (value = input.value))}
        class="input-with-mask-control"
        type="text"
        id={inputId}
        {...aria.control}
        bind:this={field}
        bind:value={() => value, (next) => (value = field?.value ?? next)}
        defaultValue={initialValue}
        {placeholder}
        {disabled}
        {oninput}
    />
</div>
