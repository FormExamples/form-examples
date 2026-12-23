<script lang="ts">
    // Combobox component
    //
    // A headless combobox combining a text input with a dropdown listbox of
    // suggestions for autocomplete or type-ahead search experiences. Users type into
    // the input to filter suggestions, then select from matching options in the
    // dropdown. Commonly used for search fields, address inputs, tag selectors, and
    // choosing from large option sets.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name via aria-label on both input and listbox.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   describedBy — string, optional. Ids put in aria-describedby on the inner control, such as Field's description and
    //     error (its describedBy), which restProps cannot reach because they go to the wrapper (tasks.md P96-T17).
    //   invalid — boolean, default false. Sets aria-invalid="true" on the inner control while an error is shown.
    //   value — string, default "". Bindable current text input value.
    //   open — boolean, default false. Bindable dropdown visibility state.
    //   onSelect — function, optional. Called with the chosen option's data-value, else its text.
    //   selected — string, default "". Bindable. The chosen option's data-value (else its text); typing clears it, since
    //     the text then names no chosen option.
    //   name — string, optional. When set, a hidden input carries `selected` for a form: the chosen option's value, not the
    //     words in the field. A form reset puts the text and the selection back to what they were given first (P96-T45).
    //   form — string, optional. The id of the form the hidden input belongs to, when the combobox sits outside it.
    //   children — Snippet, required. Option elements rendered inside the listbox dropdown.
    //   ...restProps — additional HTML attributes spread onto the wrapper <div>.
    //
    // Syntax:
    //   <Combobox label="Search" bind:value bind:open>
    //     <div role="option">Option 1</div>
    //   </Combobox>
    //
    //   <!-- In a form: sends medicine=amoxicillin, not the words shown -->
    //   <Combobox label="Medicine" name="medicine" bind:value bind:selected bind:open>
    //     <div role="option" data-value="amoxicillin">Amoxicillin</div>
    //   </Combobox>
    //
    // Examples:
    //   <!-- Combobox with filtered options -->
    //   <Combobox label="Select a fruit" bind:value bind:open>
    //     {#each filtered as option}
    //       <div role="option">{option}</div>
    //     {/each}
    //   </Combobox>
    //
    // Keyboard:
    //   - ArrowDown, ArrowUp: open on the first or last option, then move and wrap
    //   - Home, End: jump to the first or last option while open
    //   - Enter: choose the highlighted option
    //   - Escape: close while open; left alone while closed
    //   - Alt+ArrowDown opens without a highlight; Alt+ArrowUp closes
    //
    // Accessibility:
    //   - role="combobox" on the input identifies it as a combobox widget
    //   - aria-expanded reflects the open state for screen readers
    //   - aria-controls links the input to the associated listbox by ID
    //   - aria-autocomplete="list" indicates suggestions are provided via a list
    //   - role="listbox" on the dropdown identifies selectable options
    //
    // Internationalization:
    //   - The label prop provides the accessible name; no hardcoded strings
    //   - All option content is provided by consumers through the children snippet
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Generates a unique listboxId for the aria-controls relationship
    //   - Consumer is responsible for filtering options based on value
    //   - combobox-keys.ts owns the keys, typing, blur and pointer: the one module the catalogs share
    //
    // References:
    //   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { untrack, type Snippet } from "svelte";

    const uid = $props.id();
    const listboxId = `combobox-listbox-${uid}`;

    import { popoverState } from "../Popover/popover.js";
    import { attachCombobox, setActiveOption } from "./combobox-keys";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        describedBy = undefined,
        invalid = false,
        value = $bindable(""),
        open = $bindable(false),
        onSelect = undefined,
        selected = $bindable(""),
        name = undefined,
        form = undefined,
        resultCount = undefined,
        resultsLabel = undefined,
        noResultsLabel = undefined,
        statusDelay = 500,
        children,
        ...restProps
    }: {
        /** Accessible label. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby: aria-labelledby passed through the rest props lands on the root, which names nothing a screen reader stops on (tasks.md P85-T24). */
        labelledBy?: string;
        /** Ids for aria-describedby on the inner control, such as Field's describedBy (tasks.md P96-T17). */
        describedBy?: string;
        /** aria-invalid="true" on the inner control while an error is shown, such as Field's invalid. */
        invalid?: boolean;
        /** Current input value. Bindable. */
        value?: string;
        /** Whether dropdown is open. Bindable. */
        open?: boolean;
        /** Called with the chosen option's value. */
        onSelect?: (value: string) => void;
        /** The chosen option's data-value, else its text; "" while nothing is chosen. Bindable. */
        selected?: string;
        /** Form field name: a hidden input sends `selected`, the chosen option's value (tasks.md P96-T45). */
        name?: string;
        /** The id of the form the hidden input belongs to, when the combobox is outside it. */
        form?: string;
        /** How many options match the text, as the consumer counts them (the consumer filters the options). */
        resultCount?: number;
        /** The count in the consumer's words ("4 matches"), announced politely when typing pauses. */
        resultsLabel?: (count: number) => string;
        /** The consumer's words when nothing matches ("No matches"), shown and announced. */
        noResultsLabel?: string;
        /** How long typing must pause, in milliseconds, before the count is announced. Default 500. */
        statusDelay?: number;
        /** Dropdown option elements. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "describedBy"
        | "invalid"
        | "value"
        | "open"
        | "onSelect"
        | "selected"
        | "name"
        | "form"
        | "resultCount"
        | "resultsLabel"
        | "noResultsLabel"
        | "statusDelay"
        | "children"
    > = $props();

    $effect(() =>
        warnMissingName(
            "Combobox",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    let input = $state<HTMLInputElement>();
    let list = $state<HTMLElement>();

    $effect(() => {
        return attachCombobox(input!, list!, {
            open: () => open,
            setOpen: (next) => (open = next),
            choose: (chosen) => {
                value = chosen;
                selected = chosen;
                onSelect?.(chosen);
            },
        });
    });

    // The count, or "no matches", in the consumer's words, after typing pauses, so a screen reader is not interrupted at
    // every keystroke (P34-T2). Shown only while the list is open and the consumer has given the words.
    let status = $state("");
    $effect(() => {
        const count = resultCount;
        const words =
            count === undefined
                ? ""
                : count === 0
                  ? (noResultsLabel ?? "")
                  : (resultsLabel?.(count) ?? "");
        const isOpen = open;
        void value;
        // Closed is free: the status is cleared at once and no timer waits (spec/headless, unused means free).
        if (!isOpen) {
            status = "";
            return;
        }
        const timer = setTimeout(() => (status = words), statusDelay);
        return () => clearTimeout(timer);
    });

    // Form reset: the hidden input's value is its default, so a reset leaves it as the user left it, and the text box goes
    // back to its default attribute, which the framework may not have written. Put the text and the selection back to
    // what they were given first, one tick after `reset`, and not when the reset was cancelled (as WheelPicker does).
    let field = $state<HTMLInputElement>();
    const initialValue = untrack(() => value);
    const initialSelected = untrack(() => selected);
    $effect(() => {
        const owner = field?.form;
        if (!owner) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onReset = (event: Event) => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (event.defaultPrevented) return;
                value = initialValue;
                selected = initialSelected;
                if (input && input.value !== initialValue) input.value = initialValue;
            }, 0);
        };
        owner.addEventListener("reset", onReset);
        return () => {
            clearTimeout(timer);
            owner.removeEventListener("reset", onReset);
        };
    });

    // Closed from outside: no highlight survives into the next opening.
    $effect(() => {
        if (!open && input && list) setActiveOption(input, list, null);
    });
</script>

<!-- Combobox.svelte -->
<div
    class={["combobox", className]}
    {...restProps}
>
    <input
        type="text"
        role="combobox"
        id={inputId}
        aria-labelledby={labelledBy}
        aria-label={label || undefined}
        aria-describedby={describedBy || undefined}
        aria-invalid={invalid || undefined}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-autocomplete="list"
        bind:this={input}
        bind:value
        oninput={() => (selected = "")}
    />
    {#if name}
        <input
            bind:this={field}
            type="hidden"
            {name}
            value={selected}
            {form}
        />
    {/if}
    <div
        bind:this={list}
        role="listbox"
        popover="manual"
        use:popoverState={open}
        id={listboxId}
        aria-labelledby={labelledBy}
        aria-label={label || undefined}
    >
        {@render children?.()}
    </div>
    {#if resultsLabel || noResultsLabel}
        <p
            class="combobox-status"
            role="status"
            data-results={resultCount}
        >
            {status}
        </p>
    {/if}
</div>
