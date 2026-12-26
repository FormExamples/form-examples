<script lang="ts">
    // CheckListItem component
    //
    // A single item within a CheckList. Renders as an <li> containing a
    // checkbox <input> and a <label> for the item text. Supports checked
    // and disabled states. Designed for use inside a CheckList <ol>.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   checked — boolean, default false, bindable. Whether the checkbox is checked; bind:checked follows the user's
    //             ticks (tasks.md P96-T30).
    //   disabled — boolean, default false. Whether the checkbox is disabled.
    //   name — string, optional. The checkbox's form field name.
    //   value — string, optional. The checkbox's form value (sent when ticked).
    //   description — Snippet, optional. Text after the label, outside it, linked to the checkbox with
    //             aria-describedby, so it is read as a description and not as part of the name.
    //   children — Snippet, required. The label content for this item.
    //   ...restProps — additional HTML attributes spread onto the <li>.
    //
    // Syntax:
    //   <CheckListItem>Task one</CheckListItem>
    //
    // Examples:
    //   <!-- Checked item -->
    //   <CheckListItem checked>Create account</CheckListItem>
    //
    //   <!-- Disabled item -->
    //   <CheckListItem disabled>Locked step</CheckListItem>
    //
    //   <!-- Bound to the caller's state, sent with a form, with a description -->
    //   <CheckListItem bind:checked={done} name="roadmap" value="rm-102">
    //       Cardiac care
    //       {#snippet description()}Owned by the heart team{/snippet}
    //   </CheckListItem>
    //
    // Keyboard:
    //   - Space: toggles the checkbox when focused
    //   - Tab: moves focus to the next focusable element
    //
    // Accessibility:
    //   - Native <input type="checkbox"> provides built-in accessibility
    //   - <label> wraps the checkbox and text for a larger click target
    //   - disabled attribute prevents interaction when set
    //
    // Internationalization:
    //   - Item text comes through children snippet; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a CheckList component (which provides the <ol>)
    //
    // References:
    //   - MDN checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox

    import { inputReset } from "../Form/isolated-reset";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        checked = $bindable(false),
        disabled = false,
        name = undefined,
        value = undefined,
        description = undefined,
        children,
        ...restProps
    }: {
        /** Whether the checkbox is checked. Bindable. */
        checked?: boolean;
        /** Whether the checkbox is disabled. */
        disabled?: boolean;
        /** The checkbox's form field name. */
        name?: string;
        /** The checkbox's form value. */
        value?: string;
        /** Text after the label, linked to the checkbox as its description. */
        description?: Snippet;
        /** Item label content. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["li"],
        "checked" | "disabled" | "name" | "value" | "children"
    > = $props();

    let checkbox: HTMLInputElement;
    const initialChecked = untrack(() => checked);

    const uid = $props.id();
    const descriptionId = `check-list-item-description-${uid}`;
</script>

<!-- CheckListItem.svelte -->
<li
    class={["check-list-item", className]}
    {...restProps}
>
    <label>
        <input
            type="checkbox"
            bind:this={checkbox}
            bind:checked={() => checked, (next) => (checked = checkbox?.checked ?? next)}
            defaultChecked={initialChecked}
            {@attach inputReset(null, (input) => (checked = input.checked))}
            {disabled}
            {name}
            {value}
            aria-describedby={description ? descriptionId : undefined}
        />
        {@render children?.()}
    </label>
    {#if description}
        <span
            class="check-list-item-description"
            id={descriptionId}>{@render description()}</span
        >
    {/if}
</li>
