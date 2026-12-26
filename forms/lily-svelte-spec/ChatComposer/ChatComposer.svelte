<script lang="ts">
    // ChatComposer component
    //
    // A headless chat input form: a <textarea> that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).
    //
    // Props:
    //   class — string, optional. CSS class name.
    //   label — string, required. Accessible name of the textarea.
    //   sendLabel — string, required. Visible/accessible word for the send button.
    //   stopLabel — string, required. Visible/accessible word for the stop button.
    //   value — string, default "". Bindable.
    //   placeholder, name — optional, passed to the textarea.
    //   minRows — number, default 1. maxRows — number, default 8.
    //   busy — boolean, default false. A reply is in progress: the button becomes "stop".
    //   disabled — boolean, default false.
    //   onSend(value) — called on Enter or submit when there is text and not busy/disabled.
    //   onStop() — called when the stop button is pressed.
    //   children — Snippet, optional. Rendered inside the form, before the textarea.
    //   ...restProps — additional HTML attributes spread onto the root <form>.
    //
    // Keyboard: Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored.
    //
    // Claude rules:
    //   - Headless: no CSS, no inline styles, no animation, no hardcoded strings
    import { composerEnter, syncComposerSend } from "../composer-enter";
    import { afterFormReset } from "../after-form-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        sendLabel,
        stopLabel,
        value = $bindable(""),
        placeholder = undefined,
        name = undefined,
        minRows = 1,
        maxRows = 8,
        busy = false,
        disabled = false,
        onSend,
        onStop,
        children,
        ...restProps
    }: {
        /** Accessible name of the textarea. */
        label: string;
        /** Word for the send button. */
        sendLabel: string;
        /** Word for the stop button. */
        stopLabel: string;
        /** The text. Bindable. */
        value?: string;
        placeholder?: string;
        name?: string;
        minRows?: number;
        maxRows?: number;
        /** A reply is in progress. */
        busy?: boolean;
        disabled?: boolean;
        onSend?: (value: string) => void;
        onStop?: () => void;
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["form"],
        | "label"
        | "sendLabel"
        | "stopLabel"
        | "value"
        | "placeholder"
        | "name"
        | "minRows"
        | "maxRows"
        | "busy"
        | "disabled"
        | "onSend"
        | "onStop"
        | "children"
    > = $props();

    // Use an attachment so the binding reads pre-hydration edits before the
    // first render. A delayed reset must also respect a newer draft.
    let reset: ReturnType<typeof afterFormReset>;
    function followReset(input: HTMLTextAreaElement) {
        reset = afterFormReset(input.form!, () => (value = input.value), input);
        return reset;
    }

    let field: HTMLTextAreaElement;
    let button: HTMLButtonElement;
    const initialValue = untrack(() => value);
    const empty = $derived(value.trim() === "");
    const rows = $derived(
        Math.max(1, Math.min(maxRows, Math.max(minRows, value.split(/\r\n?|\n/).length))),
    );

    function onKeydown(event: KeyboardEvent & { currentTarget: HTMLFormElement }) {
        restProps.onkeydown?.(event);
        if (event.target !== field) return;
        if (event.key === "Enter" && reset?.flush()) syncComposerSend(field, button);
        composerEnter(event, field, button);
    }

    function onSubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
        restProps.onsubmit?.(event);
        if (event.defaultPrevented) return;
        event.preventDefault();
        // The browser restores the textarea before the reset binding runs.
        const draft = field.value;
        if (!busy && !disabled && draft.trim() !== "" && !field.matches(":disabled"))
            onSend?.(draft);
    }
</script>

<!-- ChatComposer.svelte -->
<form
    class={["chat-composer", className]}
    {...restProps}
    onkeydown={onKeydown}
    onsubmit={onSubmit}
>
    {@render children?.()}
    <textarea
        class="chat-composer-input"
        aria-label={label}
        bind:this={field}
        bind:value={() => value, (next) => (value = field?.value ?? next)}
        defaultValue={initialValue}
        {@attach followReset}
        oninput={() => syncComposerSend(field, button)}
        {rows}
        {placeholder}
        {name}
        {disabled}></textarea>
    <button
        bind:this={button}
        class="chat-composer-button"
        type={busy ? "button" : "submit"}
        data-state={busy ? "stop" : "send"}
        disabled={disabled || (!busy && empty)}
        onclick={busy
            ? (event) => {
                  if (!event.defaultPrevented && !button.matches(":disabled")) onStop?.();
              }
            : undefined}
    >
        <span class="chat-composer-button-label">{busy ? stopLabel : sendLabel}</span>
    </button>
</form>
