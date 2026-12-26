<script lang="ts">
    // SwitchButton component
    //
    // A headless toggle switch that provides a binary on/off control using
    // role="switch" with aria-checked. It renders as a <button> element and
    // supports both click and keyboard (Space key) activation. Commonly used
    // for settings, preferences, and feature toggles where users need to
    // enable or disable a single option without submitting a form.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name via aria-label.
    //   checked — boolean, default false. Whether the switch is on; bindable with bind:checked.
    //   disabled — boolean, default false. Whether the switch is disabled.
    //   name — string, optional. When set, the switch is a form field: a hidden input inside the button carries name=value
    //     while the switch is on, and nothing while it is off or disabled, as a checkbox does. A form reset puts the switch
    //     back to the state it was given first (tasks.md P96-T45).
    //   value — string, default "on". What the form sends while the switch is on, as a checkbox's value.
    //   form — string, optional. The id of the form the switch belongs to, when it sits outside it.
    //   ...restProps — additional HTML attributes spread onto the <button>.
    //
    // Syntax:
    //   <SwitchButton label="Enable notifications" bind:checked />
    //
    // Examples:
    //   <!-- Dark mode switch with conditional disabled -->
    //   <SwitchButton label="Dark mode" bind:checked={darkMode} disabled={locked} />
    //
    //   <!-- In a form: sends reminders=yes while on -->
    //   <SwitchButton label="Text message reminders" name="reminders" value="yes" bind:checked={reminders} />
    //
    // Keyboard:
    //   - Space: toggles the switch between on and off states (custom handler with preventDefault)
    //   - Enter: activates the button (native button behavior)
    //
    // Accessibility:
    //   - role="switch" identifies the element as a two-state toggle switch
    //   - aria-checked={checked} communicates whether the switch is on or off
    //   - aria-label={label} provides the accessible name for the switch control
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable() for two-way data binding on checked prop
    //   - type="button" prevents accidental form submission
    //   - With name, a hidden &lt;input&gt; inside the button is the form value (a hidden input is not interactive content, so it
    //     may sit in a button); it is disabled, so not sent, while the switch is off or disabled
    //
    // References:
    //   - WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
    //   - WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch

    import { buttonActivation, buttonUnavailable } from "../Button/disabled-activation";
    import { toggleActivation } from "../ToggleButton/activation";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack } from "svelte";
    import { afterFormReset, formOwner } from "../after-form-reset";
    import { warnMissingName } from "../dev-warning";

    let {
        class: className = "",
        label,
        checked = $bindable(false),
        disabled = false,
        name = undefined,
        value = "on",
        form = undefined,
        ...restProps
    }: {
        /** Accessible label. */
        label: string;
        /** Whether the switch is on. Bindable. */
        checked?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** Form field name: with it, the form sends name=value while the switch is on (tasks.md P96-T45). */
        name?: string;
        /** What the form sends while the switch is on. Default "on", as a checkbox. */
        value?: string;
        /** The id of the form the switch belongs to, when it sits outside it. */
        form?: string;
    } & Omit<
        SvelteHTMLElements["button"],
        "label" | "checked" | "disabled" | "name" | "value" | "form"
    > = $props();

    $effect(() =>
        warnMissingName(
            "SwitchButton",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    // Form reset: put the switch back to the state it was given first, one tick after `reset` (once the browser has reset
    // the form), and not when the reset was cancelled. Only a switch with a name is a form field.
    let field = $state<HTMLInputElement>();
    let stopReset: ReturnType<typeof afterFormReset> | undefined;
    const initialChecked = untrack(() => checked);
    // Derived, so a render that leaves the form the same keeps the listener, and a reset still waiting in it (P99-T15).
    const owner = $derived(formOwner(field, form));
    $effect(() => {
        if (!owner) return;
        stopReset = afterFormReset(owner, () => {
            checked = initialChecked;
        });
        return stopReset;
    });

    const activation = toggleActivation(
        () => restProps,
        () => {
            checked = !(stopReset?.takeReset() ? initialChecked : checked);
        },
    );
</script>

<!-- SwitchButton.svelte -->
<button
    class={["switch-button", className]}
    aria-label={label}
    {disabled}
    {...restProps}
    type="button"
    role="switch"
    aria-checked={checked}
    {...activation}
    {...buttonActivation(restProps, disabled)}
    >{#if name}<input
            bind:this={field}
            type="hidden"
            {name}
            {value}
            {form}
            disabled={!checked || buttonUnavailable(restProps, disabled)}
        />{/if}</button
>
