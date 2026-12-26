<script lang="ts">
    // CurrencyInput component
    //
    // A currency input rendered as a native <input type="text" inputmode="decimal">.
    // Typed text keeps its separators and trailing zeros. Programmatic values
    // use the locale's digits and decimal mark. The consumer picks the currency
    // and supplies any surrounding symbol.
    //
    // Props:
    //   class        — string, optional. CSS class name.
    //   label        — string, optional with a visible label. Accessible name via aria-label.
    //   value        — number | undefined, bindable. Parsed numeric value.
    //   currencyCode — string, required, no default. ISO 4217 currency code.
    //   locale       — string, optional. A BCP 47 locale: the text is read with its separators ("12,50" in fr-FR is 12.5,
    //                  "1 234,5" is 1234.5) and no more decimals than the currency has. Without it, the text is read as a
    //                  JavaScript number ("12.50"). Text that cannot be read sets value to undefined and
    //                  data-amount-invalid to "not-a-number" or "decimals", so the consumer can show its own words beside
    //                  the text, which stays as typed (tasks.md P54-T2).
    //   min, max     — number, optional. Limits, never clamping: an amount beyond one sets data-amount-out-of-range to
    //                  "min" or "max" and keeps its value (tasks.md P65-T18).
    //   minError, maxError — string, optional. Your words for that; with them the input is invalid and the form does not
    //                  submit.
    //   required, disabled — boolean, default false.
    //   ...restProps — spread onto the <input>.
    //
    // Claude rules:
    //   - Headless: no CSS, no styles; no locale formatting baked in
    //   - Never default currencyCode (AGENTS/internationalization.md)

    import type { SvelteHTMLElements } from "svelte/elements";
    import { afterFormReset, formOwner } from "../after-form-reset";
    import { untrack } from "svelte";
    import { formatAmountText, readCurrencyText, watchAmountRange } from "../amount-text";

    let {
        class: className = "",
        label,
        value = $bindable(undefined),
        currencyCode,
        locale = undefined,
        min = undefined,
        max = undefined,
        minError = undefined,
        maxError = undefined,
        required = false,
        disabled = false,
        ...restProps
    }: {
        class?: string;
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        value?: number | undefined;
        currencyCode: string;
        locale?: string;
        min?: number;
        max?: number;
        minError?: string;
        maxError?: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["input"],
        | "class"
        | "label"
        | "value"
        | "currencyCode"
        | "locale"
        | "min"
        | "max"
        | "minError"
        | "maxError"
        | "required"
        | "disabled"
    > = $props();

    let invalid: "not-a-number" | "decimals" | undefined = $state(undefined);
    const initialValue = untrack(() => value);
    const defaultText = $derived(formatAmountText(initialValue, locale));
    let text = $state(untrack(() => defaultText));
    let lastRead = initialValue;
    let lastLocale = untrack(() => locale);
    let lastCode = untrack(() => currencyCode);
    let edited = false;

    function readText(next: string) {
        text = next;
        const read = readCurrencyText(next, locale, currencyCode);
        lastRead = read.value;
        value = read.value;
        invalid = read.invalid;
    }

    $effect.pre(() => {
        if (value !== lastRead) {
            lastRead = value;
            text = formatAmountText(value, locale);
            invalid = undefined;
            edited = false;
        } else {
            if (locale !== lastLocale && invalid === undefined && value !== undefined) {
                text = formatAmountText(value, locale);
            }
            // A draft can have too many decimals for the newly selected currency.
            if (edited && currencyCode !== lastCode) readText(text);
        }
        lastLocale = locale;
        lastCode = currencyCode;
    });

    let field = $state<HTMLInputElement>(null!);
    // After the DOM has the text, and again when it or a limit changes.
    $effect(() => {
        void text;
        return watchAmountRange(field, { locale, min, max, minError, maxError });
    });

    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(field, restProps.form ?? undefined));
    $effect(() => {
        if (!owner) return;
        return afterFormReset(
            owner,
            () => {
                if (field.value !== field.defaultValue) return;
                edited = false;
                readText(field.value);
            },
            field,
        );
    });
</script>

<!-- CurrencyInput.svelte -->
<input
    bind:this={field}
    class={["currency-input", className]}
    type="text"
    inputmode="decimal"
    aria-label={label || undefined}
    data-currency-code={currencyCode}
    data-amount-invalid={invalid}
    value={text}
    {min}
    {max}
    {required}
    {disabled}
    defaultValue={defaultText}
    {...restProps}
    oninput={(event) => {
        edited = true;
        readText(event.currentTarget.value);
        restProps.oninput?.(event);
    }}
/>
