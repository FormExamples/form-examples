<script lang="ts">
    // Autosuggest component
    //
    // A text input that proposes matching options as users type: the WAI-ARIA
    // combobox pattern with list autocomplete. The input is the combobox; the
    // suggestions are a listbox of options. The consumer computes the
    // suggestions in onInput (filtering, fetching) and passes them back in
    // `suggestions`; the component owns the open state, the highlight, the keys
    // and the selection.
    //
    // Props:
    //   class — string, optional. Appended to the root's class list.
    //   label — string, optional with a visible label. Accessible name of the input and the listbox.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — string, default "". Bindable. The input's text.
    //   suggestions — { value: string; label: string }[], default []. The options to show.
    //   onInput — (query: string) => void, optional. Called as the user types.
    //   onSelect — (value: string) => void, optional. Called when a suggestion is chosen.
    //   placeholder — string, optional. Placeholder text.
    //   name — string, optional. Form field name of the input.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <Autosuggest label="Country" bind:value {suggestions} onInput={search} />
    //
    // Keyboard:
    //   - ArrowDown: open the list / highlight the next option (wraps)
    //   - ArrowUp: open the list / highlight the previous option (wraps)
    //   - Home / End: highlight the first / last option while the list is open
    //   - Enter: choose the highlighted option
    //   - Escape: close the list without choosing
    //
    // Accessibility:
    //   - role="combobox" on the input, aria-autocomplete="list", aria-expanded,
    //     aria-controls naming the listbox, aria-activedescendant naming the
    //     highlighted option (which carries aria-selected="true")
    //   - The list stays in the DOM, hidden while closed, so aria-controls always resolves
    //
    // Claude rules:
    //   - Choosing an option writes its `value` into the input and closes the list
    //   - The list opens only while there are suggestions; blur closes it
    //   - Pressing on an option does not blur the input, so a click can choose it
    //   - A form reset restores the starting text (defaultValue + bind:value)
    //
    // References:
    //   - WAI-ARIA APG combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

    import { afterFormReset } from "../after-form-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { autosuggestKey, suggestionIndex } from "../autosuggest-keys";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";
    import { untrack } from "svelte";

    const uid = $props.id();
    const listId = `autosuggest-list-${uid}`;
    const optionId = (index: number) => `autosuggest-option-${uid}-${index}`;

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        value = $bindable(""),
        suggestions = [],
        onInput = undefined,
        onSelect = undefined,
        placeholder = undefined,
        name = undefined,
        ...restProps
    }: {
        /** Accessible label. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** The input's text. Bindable. */
        value?: string;
        /** The options to show. */
        suggestions?: { value: string; label: string }[];
        /** Called with the typed text. */
        onInput?: (query: string) => void;
        /** Called with the chosen suggestion's value. */
        onSelect?: (value: string) => void;
        /** Placeholder text. */
        placeholder?: string;
        /** Form field name. */
        name?: string;
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "value" | "suggestions" | "onInput" | "onSelect" | "placeholder" | "name"
    > = $props();

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));

    $effect(() =>
        warnMissingName(
            "Autosuggest",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    // The starting text, which a form reset restores (bind:value reads defaultValue).
    const initialValue = untrack(() => value);
    // Svelte delivers the default in a microtask after reset. The user
    // may already have entered another query by the time it runs.
    function readText(next: string) {
        value = field?.value ?? next;
    }

    // `wanted` is what the user asked for (typing or arrowing asks for the list; Escape, choosing and blur withdraw it). The list is open only
    // when it is wanted AND there is something to show, so suggestions arriving late from a fetch open it, and an empty result closes it.
    let wanted = $state(false);
    let field: HTMLInputElement;
    let reset: ReturnType<typeof afterFormReset> | undefined;
    $effect(() => {
        if (!field.form) return;
        reset = afterFormReset(
            field.form,
            () => {
                if (field.value !== field.defaultValue) return;
                value = field.value;
                onblur();
            },
            field,
        );
        return () => {
            reset?.();
            reset = undefined;
        };
    });
    let list: HTMLUListElement;
    let activeValue = $state<string>();
    const active = $derived(suggestionIndex(suggestions, activeValue));
    $effect(() => {
        if (active < 0) activeValue = undefined;
        else list.children[active]?.scrollIntoView?.({ block: "nearest" });
    });
    const open = $derived(wanted && suggestions.length > 0);

    function choose(index: number) {
        const suggestion = suggestions[index];
        // Guard against an index from before the suggestions changed.
        if (!suggestion) return;
        reset?.takeReset();
        value = suggestion.value;
        wanted = false;
        activeValue = undefined;
        onSelect?.(suggestion.value);
    }

    function oninput(event: Event) {
        value = (event.currentTarget as HTMLInputElement).value;
        wanted = true;
        activeValue = undefined;
        onInput?.(value);
    }

    function onkeydown(event: KeyboardEvent) {
        reset?.flush();
        const action = autosuggestKey(event, suggestions.length, wanted, active);
        if (!action) return;
        if (action.kind !== "close" || open) event.preventDefault();
        if (action.kind === "close") return onblur();
        if (action.kind === "choose") return choose(active);
        wanted = true;
        activeValue = suggestions[action.index]?.value;
    }

    function onblur() {
        wanted = false;
        activeValue = undefined;
    }
</script>

<!-- Autosuggest.svelte -->
<div
    class={["autosuggest", className]}
    {...restProps}
    {...aria.wrapper}
>
    <input
        bind:this={field}
        class="autosuggest-input"
        type="text"
        role="combobox"
        autocomplete="off"
        id={inputId}
        {...aria.control}
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        {placeholder}
        {name}
        bind:value={() => value, readText}
        defaultValue={initialValue}
        {oninput}
        {onkeydown}
        {onblur}
    />
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions (keeps focus in the input while an option is pressed) -->
    <ul
        bind:this={list}
        class="autosuggest-list"
        role="listbox"
        id={listId}
        {...aria.name}
        hidden={!open}
        onmousedown={(event) => event.preventDefault()}
    >
        {#each suggestions as suggestion, index (suggestion.value)}
            <!-- svelte-ignore a11y_click_events_have_key_events (the input owns the keys) -->
            <li
                class="autosuggest-option"
                role="option"
                id={optionId(index)}
                aria-selected={index === active}
                data-value={suggestion.value}
                onclick={() => choose(index)}
            >
                {suggestion.label}
            </li>
        {/each}
    </ul>
</div>
