<script lang="ts">
    // OneTimePasswordInput component
    //
    // A headless one-time-password (OTP / verification code) field. It is ONE real
    // native <input>, not a row of segmented boxes (see PinInputDiv for that), so
    // SMS / password-manager autofill (autocomplete="one-time-code") and paste work.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
    //   length — number, required. Number of characters in the code (maxlength). No default.
    //   value — string, default "". Bindable.
    //   inputMode — string, default "numeric". Use "text" for alphanumeric codes.
    //   pattern — string, default "[0-9]*". Use e.g. "[A-Za-z0-9]*" for alphanumeric codes.
    //   name — string, optional. Form field name.
    //   required, disabled — boolean, default false.
    //   ...restProps — additional HTML attributes spread onto the <input>.
    //
    // Syntax:
    //   <OneTimePasswordInput label="Verification code" length={6} bind:value />
    //
    // Keyboard:
    //   - None beyond native input behavior
    //
    // Accessibility:
    //   - aria-label={label} provides the accessible name
    //   - autocomplete="one-time-code" lets the platform offer the received code
    //
    // Internationalization:
    //   - The label prop accepts any translated string; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles
    //   - Never validates or submits; the consumer owns verification

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        length,
        value = $bindable(""),
        inputMode = "numeric",
        pattern = "[0-9]*",
        name = undefined,
        required = false,
        disabled = false,
        ...restProps
    }: {
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Number of characters in the code. */
        length: number;
        /** Current value. Bindable. */
        value?: string;
        /** Virtual keyboard hint. */
        inputMode?: string;
        /** Allowed characters pattern. */
        pattern?: string;
        /** Form field name. */
        name?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        "label" | "length" | "value" | "inputMode" | "pattern" | "name" | "required" | "disabled"
    > = $props();

    // A <label for> or a wrapping <label> names it too: element.labels finds both (tasks.md P85-T24).
    let element: HTMLInputElement | undefined = $state();

    $effect(() =>
        warnMissingName(
            "OneTimePasswordInput",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
            element?.labels?.length,
        ),
    );
</script>

<!-- OneTimePasswordInput.svelte -->
<input
    class={["one-time-password-input", className]}
    bind:this={element}
    type="text"
    inputmode={inputMode as SvelteHTMLElements["input"]["inputmode"]}
    autocomplete="one-time-code"
    maxlength={length}
    {pattern}
    spellcheck={false}
    autocapitalize="off"
    aria-label={label || undefined}
    data-length={length}
    {name}
    bind:value
    {required}
    {disabled}
    {...restProps}
/>
