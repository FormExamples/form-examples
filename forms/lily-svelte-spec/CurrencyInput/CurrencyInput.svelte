<script lang="ts">
    // CurrencyInput component
    //
    // A currency input rendered as a native <input type="text" inputmode="decimal">.
    // The component does not format the displayed value; formatting
    // (Intl.NumberFormat, separators, currency symbol placement) is the consumer's
    // responsibility. currencyCode is exposed as data-currency-code so the
    // consumer can pass it to Intl.NumberFormat. It is REQUIRED and never
    // defaulted: the component does not pick a currency.
    //
    // Props:
    //   class        — string, optional. CSS class name.
    //   label        — string, required. Accessible name via aria-label.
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
    // The text on screen is what the person typed, kept even when it cannot be read; it is replaced only when `value` is
    // set from outside to something the text does not already say.
    // The first text only; later changes of `value` are followed below.
    let text = $state(untrack(() => formatAmountText(value, locale)));
    let lastRead: number | undefined = value;
    let lastLocale = untrack(() => locale);
    $effect.pre(() => {
        if (value !== lastRead) {
            lastRead = value;
            text = formatAmountText(value, locale);
            invalid = undefined;
        } else if (locale !== lastLocale && invalid === undefined && value !== undefined) {
            // A new locale writes the same amount with its own separators ("12.5" becomes "12,5" in fr-FR), so the
            // text reads back as the value it shows. Text that could not be read stays as typed (the Roadmaps audit,
            // 2026-12-16).
            text = formatAmountText(value, locale);
        }
        lastLocale = locale;
    });

    let field: HTMLInputElement;
    // After the DOM has the text, and again when it or a limit changes.
    $effect(() => {
        void text;
        return watchAmountRange(field, { locale, min, max, minError, maxError });
    });

    function oninput(event: Event) {
        text = (event.currentTarget as HTMLInputElement).value;
        const read = readCurrencyText(text, locale, currencyCode);
        lastRead = read.value;
        value = read.value;
        invalid = read.invalid;
    }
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
    {oninput}
    {...restProps}
/>
