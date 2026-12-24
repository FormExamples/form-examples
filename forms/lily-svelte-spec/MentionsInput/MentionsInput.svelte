<script lang="ts">
    // MentionsInput component
    //
    // A text input with at-mention autocomplete suggestions. Renders a wrapper
    // <div> containing an <input role="combobox"> and a suggestions panel.
    // Consumers provide suggestions and can bind the text and open state.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — accessible name when a visible label is absent.
    //   inputId — string, optional. Put on the inner control, so a <label for> (Field's inputId) names it; label is then
    //     optional, and an empty label renders no aria-label (tasks.md P85-T24).
    //   value — bindable string, default "". Reset restores its initial value.
    //   triggerChar — string, default "@". Character that opens suggestions.
    //   expanded — boolean, default false. Whether the suggestions panel is open.
    //   placeholder — string, optional.
    //   disabled — boolean, default false.
    //   oninput — (event: Event) => void, optional. Input event handler.
    //   children — Snippet, optional. Suggestions panel content (typically a Listbox).
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <MentionsInput label="Comment" bind:value={text} bind:expanded={open}>
    //     {#snippet children()}<ul role="listbox">…</ul>{/snippet}
    //   </MentionsInput>
    //
    // Accessibility:
    //   - <input role="combobox"> with aria-haspopup="listbox", aria-expanded,
    //     aria-autocomplete="list", aria-label, and aria-controls pointing at the
    //     suggestions panel's generated id.
    //
    // Internationalization:
    //   - label, placeholder, triggerChar all come through props.
    //
    // Claude rules:
    //   - Headless: no styles.
    //   - Supply an accessible name.
    //
    // References:
    //   - Ant Design Mentions: https://ant.design/components/mentions
    //   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

    import { untrack, type Snippet } from "svelte";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { afterFormReset } from "../after-form-reset";
    import { compositeAria } from "../Field/composite-aria";
    import { warnMissingName } from "../dev-warning";
    import { popoverState } from "../Popover/popover.js";
    import { attachMentions } from "../widget-keys";

    let {
        class: className = "",
        label = undefined,
        inputId = undefined,
        labelledBy = undefined,
        value = $bindable(""),
        triggerChar = "@",
        expanded = $bindable(false),
        onQuery = undefined,
        onSelect = undefined,
        placeholder = undefined,
        disabled = false,
        oninput = undefined,
        children = undefined,
        ...restProps
    }: {
        /** CSS class appended to the base class */
        class?: string;
        /** Accessible name when a visible label is absent */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's (its inputId); a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby. Takes precedence over the forwarded name (tasks.md P85-T24). */
        labelledBy?: string;
        /** Bindable input value */
        value?: string;
        /** Character that opens the suggestions panel */
        triggerChar?: string;
        /** Whether the suggestions panel is open */
        expanded?: boolean;
        /** Called with the text after the trigger character */
        onQuery?: (query: string) => void;
        /** Called with the mention written */
        onSelect?: (value: string) => void;
        /** Placeholder text */
        placeholder?: string;
        /** Whether the input is disabled */
        disabled?: boolean;
        /** Input event handler */
        oninput?: (event: Event) => void;
        /** Suggestions panel content */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "class"
        | "label"
        | "value"
        | "triggerChar"
        | "expanded"
        | "onQuery"
        | "onSelect"
        | "placeholder"
        | "disabled"
        | "oninput"
        | "children"
    > = $props();

    const initialValue = untrack(() => value);
    // Svelte delivers the default in a microtask after reset. The user
    // may already have entered another query by the time it runs.
    function readText(next: string) {
        value = field?.value ?? next;
    }

    const aria = $derived(compositeAria(restProps, { label, inputId, labelledBy }));

    $effect(() =>
        warnMissingName(
            "MentionsInput",
            label,
            inputId,
            labelledBy,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    const uid = $props.id();
    const suggestionsId = `${uid}-suggestions`;

    let rootEl: HTMLDivElement;
    let field: HTMLInputElement;
    let querySource = $state.raw<{ text: string; trigger: string }>();

    // An option belongs to the query that produced it. Replacing the draft
    // or changing the trigger from the parent invalidates that choice.
    $effect(() => {
        if (!expanded) querySource = undefined;
        else if (
            disabled ||
            (querySource && (querySource.text !== value || querySource.trigger !== triggerChar))
        ) {
            expanded = false;
        }
    });

    $effect(() => {
        if (field.form)
            return afterFormReset(
                field.form,
                () => {
                    if (field.value !== field.defaultValue) return;
                    expanded = false;
                    value = field.value;
                },
                field,
            );
    });

    $effect(() =>
        attachMentions(rootEl, {
            onOpen: (open) => (expanded = open),
            onQuery: (query) => {
                querySource = { text: field.value, trigger: triggerChar };
                onQuery?.(query);
            },
            onSelect: (mention) => onSelect?.(mention),
        }),
    );
</script>

<!-- MentionsInput.svelte -->
<div
    bind:this={rootEl}
    class={["mentions-input", className]}
    data-trigger-char={triggerChar}
    {...restProps}
    {...aria.wrapper}
>
    <input
        bind:this={field}
        class="mentions-input-control"
        type="text"
        role="combobox"
        id={inputId}
        {...aria.control}
        aria-haspopup="listbox"
        aria-controls={suggestionsId}
        aria-expanded={expanded && !disabled}
        aria-autocomplete="list"
        bind:value={() => value, readText}
        defaultValue={initialValue}
        {placeholder}
        {disabled}
        {oninput}
    />
    <div
        class="mentions-input-suggestions"
        id={suggestionsId}
        popover="manual"
        use:popoverState={expanded && !disabled}
    >
        {#if children}{@render children()}{/if}
    </div>
</div>
