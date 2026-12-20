<script lang="ts">
    // PasswordInputOrTextInputDiv component
    //
    // A headless password input with an optional show/hide toggle button. It renders
    // a wrapper <div> containing an <input> that dynamically switches between
    // type="password" and type="text", plus a toggle button with aria-pressed state.
    // Includes autocomplete="current-password" for browser password manager support.
    // Commonly used in login forms, registration forms, and account settings.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional with a visible label. Accessible name for the password input via aria-label.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — string, default "". Current password value; bindable with bind:value.
    //   showToggle — boolean, default true. Whether to render the show/hide toggle button.
    //   toggleLabel — string, required. No default: the words are yours. Accessible label for the toggle button.
    //   required — boolean, default false. Whether the input is required.
    //   disabled — boolean, default false. Whether the input is disabled.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <PasswordInputOrTextInputDiv label="Password" bind:value />
    //
    // Examples:
    //   <!-- Password input with toggle (default) -->
    //   <PasswordInputOrTextInputDiv label="Password" bind:value />
    //
    //   <!-- Password input without toggle -->
    //   <PasswordInputOrTextInputDiv label="Password" bind:value showToggle={false} />
    //
    //   <!-- Custom toggle label for internationalization -->
    //   <PasswordInputOrTextInputDiv label="Mot de passe" bind:value toggleLabel="Afficher le mot de passe" />
    //
    // Keyboard:
    //   - Enter/Space on the toggle button: toggles password visibility
    //
    // Accessibility:
    //   - aria-label on the input provides the accessible name
    //   - aria-label on the toggle button describes its purpose
    //   - aria-pressed on the toggle button indicates current visibility state
    //   - autocomplete="current-password" enables browser password manager integration
    //
    // Internationalization:
    //   - The label and toggleLabel props are the only user-facing strings
    //   - No other hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Uses internal $state(false) for visibility; not exposed as a prop
    //   - restProps spread onto the wrapper <div>, not the <input>
    //
    // References:
    //   - HTML password input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password
    //   - WAI-ARIA Button Pattern (toggle): https://www.w3.org/WAI/ARIA/apg/patterns/button/

    import { afterFormReset } from "../after-form-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        value = $bindable(""),
        showToggle = true,
        toggleLabel,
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
        showToggle?: boolean;
        toggleLabel: string;
        required?: boolean;
        disabled?: boolean;
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "value" | "showToggle" | "toggleLabel" | "required" | "disabled"
    > = $props();

    $effect(() =>
        warnMissingName(
            "PasswordInputOrTextInputDiv",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));
    let field: HTMLInputElement;
    let visible = $state(false);
    $effect.pre(() => {
        if (disabled || !showToggle) visible = false;
    });
    $effect(() => {
        if (field.form)
            return afterFormReset(field.form, () => {
                value = field.value;
                visible = false;
            });
    });
</script>

<!-- PasswordInputOrTextInputDiv.svelte -->
<div
    class={["password-input-or-text-input-div", className]}
    {...restProps}
    {...aria.wrapper}
>
    <input
        bind:this={field}
        type={visible ? "text" : "password"}
        id={inputId}
        {...aria.control}
        bind:value
        {required}
        {disabled}
        autocomplete="current-password"
        spellcheck="false"
    />
    {#if showToggle}
        <button
            type="button"
            aria-label={toggleLabel}
            aria-pressed={visible}
            {disabled}
            onclick={() => (visible = !visible)}
        >
            {toggleLabel}
        </button>
    {/if}
</div>
