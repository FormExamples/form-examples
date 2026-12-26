<script lang="ts">
    // TextAreaInputWithCharacterCounter component
    //
    // A headless component that wraps a native <textarea> and a character counter
    // caption inside a <div>. The counter displays "[number] of [maximum] characters"
    // below the text-area-input and updates reactively as the user types. Useful for
    // feedback forms, comment fields, bio inputs, and any interface with a character limit.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional with a visible label. Accessible name for the text-area-input via aria-label.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — string, default "". Bindable text-area-input value.
    //   maxLength — number, required. Maximum number of characters allowed.
    //   counterTemplate — string, default "{count} / {max}": the numbers alone, no English. Counter text template.
    //   announceDelay — number, default 1000. Milliseconds of quiet before the counter's status takes the new count.
    //   rows — number, optional. Number of visible text rows.
    //   placeholder — string, optional. Placeholder text for the text-area-input.
    //   required — boolean, default false. Whether the text-area-input is required.
    //   disabled — boolean, default false. Whether the text-area-input is disabled.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <TextAreaInputWithCharacterCounter label="Feedback" maxLength={500} bind:value />
    //
    // Keyboard:
    //   - Tab: Focus the text-area-input (native browser behavior)
    //   - Standard text-area-input keyboard interactions
    //
    // Accessibility:
    //   - aria-label on the text-area-input provides accessible name
    //   - aria-describedby links text-area-input to the counter
    //   - the visible counter text is aria-hidden; a visually hidden role="status" (.screen-reader-span) takes the same
    //     text announceDelay ms after typing pauses, so a run of keystrokes is announced once, as GOV.UK does
    //
    // Internationalization:
    //   - counterTemplate prop allows full customization of counter text
    //   - {count} and {max} placeholders are replaced with actual values
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - restProps spread onto the wrapper <div>, not the text-area-input
    //
    // References:
    //   - MDN text-area-input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input

    import type { SvelteHTMLElements } from "svelte/elements";
    import { syncIsolatedReset } from "../Form/isolated-reset";
    import { untrack } from "svelte";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        value = $bindable(""),
        maxLength,
        counterTemplate = "{count} / {max}",
        announceDelay = 1000,
        rows = undefined,
        placeholder = undefined,
        required = false,
        disabled = false,
        ...restProps
    }: {
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        value?: string;
        maxLength: number;
        counterTemplate?: string;
        /** Milliseconds of quiet before the counter's status takes the new count. */
        announceDelay?: number;
        rows?: number;
        placeholder?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "value"
        | "maxLength"
        | "counterTemplate"
        | "announceDelay"
        | "rows"
        | "placeholder"
        | "required"
        | "disabled"
    > = $props();

    const uid = $props.id();
    const counterId = `counter-${uid}`;

    let field: HTMLTextAreaElement;
    const initialValue = untrack(() => value);

    const aria = $derived(
        compositeAria(restProps, { label, inputId, labelledBy, describedBy: counterId }),
    );

    $effect(() =>
        warnMissingName(
            "TextAreaInputWithCharacterCounter",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let counterText = $derived(
        counterTemplate
            .replaceAll("{count}", String(value.length))
            .replaceAll("{max}", String(maxLength)),
    );

    // The status takes the text only once typing has paused for announceDelay ms.
    let announced = $state(untrack(() => counterText));
    $effect(() => {
        const next = counterText;
        if (next === announced) return;
        if (announceDelay <= 0) {
            announced = next;
            return;
        }
        const timer = setTimeout(() => (announced = next), announceDelay);
        return () => clearTimeout(timer);
    });
</script>

<!-- TextAreaInputWithCharacterCounter.svelte -->
<div
    class={["text-area-input-with-character-counter", className]}
    {...restProps}
    {...aria.wrapper}
>
    <textarea
        id={inputId}
        {...aria.control}
        defaultValue={initialValue}
        {@attach (input) => syncIsolatedReset(input, (node) => (value = node.value))?.destroy}
        bind:this={field}
        bind:value={() => value, (next) => (value = field?.value ?? next)}
        maxlength={maxLength}
        {rows}
        {placeholder}
        {required}
        {disabled}></textarea>
    <span id={counterId}>
        <span aria-hidden="true">{counterText}</span>
        <span
            class="screen-reader-span"
            role="status">{announced}</span
        >
    </span>
</div>
