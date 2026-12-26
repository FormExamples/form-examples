<script lang="ts">
    // TagInputDiv component
    //
    // A group holding the consumer's tags and a text field that adds to them. When
    // the user types a value and presses Enter, the component calls the onadd
    // callback with the trimmed text and clears the field. The tags are the
    // consumer's: it keeps the collection and renders it as children, with its own
    // remove buttons.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name for the group and the field, via aria-label.
    //   value — string, default "". Current input text; bindable with bind:value.
    //   onadd — (value: string) => void | boolean, optional. Callback fired when Enter is pressed with non-empty trimmed value.
    //     Return false to reject it: the field keeps the text, so the person can correct it. When several tags are added
    //     at once (parse, by Enter or a paste), the field keeps only the rejected ones, so a retry adds no tag twice.
    //   disabled — boolean, default false. Whether the field is disabled.
    //   placeholder, name, required — set on the field.
    //   inputAttributes — HTMLInputAttributes, optional. More attributes for the field; keydown and paste stay ours.
    //   parse — (text) => string[], optional. Splits text into tags for Enter and for a paste of several.
    //   children — Snippet, optional. The tags so far.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <TagInputDiv label="Add tag" bind:value onadd={(tag) => tags.push(tag)}>
    //       {#each tags as tag}<Tag>{tag}</Tag>{/each}
    //   </TagInputDiv>
    //
    // Examples:
    //   <!-- Tag input with add handler -->
    //   <TagInputDiv label="Add skill" bind:value onadd={(skill) => skills = [...skills, skill]} />
    //
    // Keyboard:
    //   - Enter: when the field has a non-empty trimmed value, calls onadd and clears the field (unless onadd returns false).
    //     With no text it stays a normal Enter, which submits a surrounding form. Enter during
    //     an IME composition confirms the composition, so it adds nothing.
    //
    // Accessibility:
    //   - role="group" with aria-label={label} names the tags and the field together
    //   - aria-label={label} names the text field
    //
    // Internationalization:
    //   - The label prop accepts any translated string
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Uses $bindable("") for two-way binding on value
    //   - Enter handler calls preventDefault to avoid form submission
    //
    // References:
    //   - WAI-ARIA textbox role: https://www.w3.org/TR/wai-aria-1.2/#textbox

    import type { HTMLInputAttributes, SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import { isTagEnter, offerTags, pasteTags, tagsIn } from "./tag-entry";
    import { untrack, type Snippet } from "svelte";
    import { inputReset } from "../Form/isolated-reset";

    let {
        class: className = "",
        label = undefined,
        value = $bindable(""),
        onadd,
        disabled = false,
        placeholder = undefined,
        name = undefined,
        required = false,
        inputAttributes = undefined,
        parse = undefined,
        children = undefined,
        ...restProps
    }: {
        /** Names the group and its text field; optional when aria-labelledby names the group and inputAttributes (an id for a <label for>, or aria-labelledby) names the field. An empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        /** Current input value. Bindable. */
        value?: string;
        /**
         * Callback when a tag is submitted. Return `false` to reject it (a duplicate, too long, not allowed): the field then
         * keeps the text instead of clearing, so the draft survives the rejection (the Roadmaps tracker, tasks.md P96-T16).
         * With `parse`, Enter or a paste of several tags leaves only the rejected ones in the field, each followed by the
         * separator that followed it in the text, so a retry never adds an accepted tag twice (tasks.md P96-T64).
         */
        onadd?: (value: string) => void | boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** The field's placeholder. */
        placeholder?: string;
        /** The field's name. */
        name?: string;
        /** Whether the field is required. */
        required?: boolean;
        /**
         * More attributes for the inner `<input>` (id, autocomplete, maxlength, aria-describedby, inputmode). Its keydown
         * and paste handlers stay the component's (tasks.md P85-T9).
         */
        inputAttributes?: HTMLInputAttributes;
        /**
         * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste
         * that splits into more than one adds them all instead of inserting the text; a paste of one stays a paste.
         */
        parse?: (text: string) => string[];
        /** The tags so far. */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "value"
        | "onadd"
        | "disabled"
        | "placeholder"
        | "name"
        | "required"
        | "inputAttributes"
        | "parse"
        | "children"
    > = $props();

    let field: HTMLInputElement;
    const initialValue = untrack(() => value);

    $effect(() =>
        warnMissingName(
            "TagInputDiv",
            label,
            restProps["aria-label"],
            restProps["aria-labelledby"],
        ),
    );

    function onkeydown(event: KeyboardEvent) {
        const input = event.currentTarget as HTMLInputElement;
        if (!isTagEnter(event, input)) return;
        const draft = input.value;
        const previous = value;
        // A native reset may already have replaced the field. Retain line
        // separators in a caller's draft when it still matches the text input.
        const text = draft === previous.replace(/[\r\n]/g, "") ? previous : draft;
        const tags = tagsIn(text, parse);
        if (tags.length === 0) return;
        event.preventDefault();
        const rest = offerTags(text, tags, onadd);
        if (input.value !== draft || value !== previous) return;
        if (input.value !== rest) input.value = rest;
        value = rest;
    }

    function onpaste(event: ClipboardEvent) {
        const field = event.currentTarget as HTMLInputElement;
        if (pasteTags(event, field, parse, onadd)) value = field.value;
    }
</script>

<!-- TagInputDiv.svelte -->
<div
    class={["tag-input-div", className]}
    role="group"
    aria-label={label || undefined}
    {...restProps}
>
    {@render children?.()}
    <input
        aria-labelledby={label ? undefined : restProps["aria-labelledby"]}
        aria-label={label || restProps["aria-label"] || undefined}
        bind:this={field}
        bind:value={() => value, (next) => (value = field?.value ?? next)}
        defaultValue={initialValue}
        {@attach inputReset(inputAttributes?.form, (field) => (value = field.value))}
        {placeholder}
        {name}
        {required}
        {...inputAttributes}
        class={["tag-input-div-field", inputAttributes?.class]}
        type="text"
        disabled={disabled || inputAttributes?.disabled}
        {onkeydown}
        {onpaste}
    />
</div>
