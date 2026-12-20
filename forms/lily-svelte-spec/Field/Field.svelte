<script lang="ts">
    // Field component
    //
    // A form field wrapper that combines a label, description, and error message
    // with proper labelling via the for attribute and accessible error announcements.
    // Works with any input type: text inputs, selects, textareas, checkboxes, and
    // more. Auto-generates IDs for linking the label to its input and for associating
    // description and error elements via ARIA attributes.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Visible label text.
    //   description — string, default undefined. Helper text displayed below the label.
    //   error — string, default undefined. Error message displayed below the input.
    //   required — boolean, default false. Sets data-required; put native required on the control yourself.
    //   requiredText / optionalText — string, optional. Your words after the label ("(required)", "(optional)").
    //   errorPrefix — string, optional. Words read before the error ("Error:"), in field-error-prefix for CSS to hide.
    //   as — "div" | "fieldset", default "div". "fieldset" renders the label as a <legend> for a group of controls.
    //   inputId — string, default undefined. ID of the input to link the label to; auto-generated if omitted.
    //   children — Snippet<[{ id, describedBy, invalid }]>, required. Form control (input, select, text-area-input, etc.).
    //     It receives the id the label points at, the ids of the description and the error shown (describedBy, or
    //     undefined), and whether there is an error (P86-T3). Give the control the id ({f.id}); Field then puts the
    //     description and error ids in its aria-describedby, after none of yours are lost, and aria-invalid="true" while an
    //     error is shown, in the browser (P96-T46). For server-rendered HTML that has them before any script runs, also
    //     spread aria-describedby={f.describedBy} aria-invalid={f.invalid || undefined}. A snippet with no argument works.
    //   ...restProps — additional HTML attributes spread onto the outer <div>.
    //
    // Syntax:
    //   <Field label="Name">{#snippet children(f)}<input id={f.id} />{/snippet}</Field>
    //
    // Examples (each one is rendered and checked by browser-tests/field-examples.browser.ts, from FieldExamplesFixture.svelte):
    //   <!-- Field with description -->
    //   <Field label="Name" description="Enter your full name">
    //     {#snippet children(f)}
    //       <input id={f.id} name="name" autocomplete="name" aria-describedby={f.describedBy} />
    //     {/snippet}
    //   </Field>
    //
    //   <!-- Required field with error -->
    //   <Field label="Email" required requiredText="(required)" errorPrefix="Error:" error="Enter an email address">
    //     {#snippet children(f)}
    //       <input id={f.id} type="email" name="email" required aria-describedby={f.describedBy} aria-invalid={f.invalid || undefined} />
    //     {/snippet}
    //   </Field>
    //
    //   <!-- A group of radios: the label is the legend, and the fieldset carries the description -->
    //   <Field as="fieldset" label="Contact by" description="Choose one">
    //     <label><input type="radio" name="contact" value="email" /> Email</label>
    //     <label><input type="radio" name="contact" value="phone" /> Phone</label>
    //   </Field>
    //
    // Keyboard:
    //   - None — passive container; clicking the label focuses the associated input via native for attribute
    //
    // Accessibility:
    //   - <label for={fieldId}> links the visible label to the input element
    //   - The control the label points at (its id) gets aria-describedby with the description and error ids, merged with
    //     the consumer's own, and aria-invalid="true" while an error is shown; a MutationObserver on the field keeps the link
    //     while the field is rendered (shared/field-control.ts, P96-T46)
    //   - The error paragraph is static text, not role="alert": several fields failing at once would each interrupt the
    //     screen reader. The control names it through aria-describedby, and on submit the error-summary takes focus and is
    //     read (P86-T3)
    //   - No asterisk: requiredText is read with the label, so "required" is never colour or a symbol alone
    //   - data-required attribute on wrapper for consumer CSS styling
    //
    // Internationalization:
    //   - The label, description, and error props accept any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Auto-generates IDs using $derived() if inputId is not provided
    //   - Derives descId and errorId from the field ID for ARIA linking
    //
    // References:
    //   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
    //   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { descriptionIds } from "./composite-aria";
    import { attachFieldLink, newFieldLinkMemory } from "./field-control";

    let {
        class: className = "",
        label,
        description = undefined,
        error = undefined,
        errorPrefix = undefined,
        errorPosition = "after",
        describedBy: extraDescribedBy = undefined,
        required = false,
        requiredText = undefined,
        optionalText = undefined,
        as = "div",
        inputId = undefined,
        children,
        ...restProps
    }: {
        /** Visible label text. */
        label: string;
        /** Helper description. */
        description?: string;
        /** Error message. */
        error?: string;
        /** Words read before the error, such as "Error:" or "Gwall:", in their own span (`field-error-prefix`) for the consumer's CSS to hide visually. */
        errorPrefix?: string;
        /** Where the error sits: after the control (default) or before it, between the description and the control. */
        errorPosition?: "before" | "after";
        /** More ids that describe the control, such as a character counter's or a hint outside the field; read after the description and the error. */
        describedBy?: string;
        /** Whether the field is required. */
        required?: boolean;
        /**
         * Your words after the label of a required field, such as "(required)" or "(gofynnol)", in a
         * `field-required` span; read with the label. Nothing by default: the component adds no asterisk (the
         * Roadmaps audit, 2026-12-16).
         */
        requiredText?: string;
        /** Your words after the label of a field that is not required, such as "(optional)", in a `field-optional` span. */
        optionalText?: string;
        /**
         * `"fieldset"` for a group of controls (radios, checkboxes, a date in three inputs): the root is a
         * `<fieldset>`, the label its `<legend>`, and the description and error describe the fieldset, so each control
         * does not repeat them. Default `"div"`.
         */
        as?: "div" | "fieldset";
        /** ID of the input to link the label to. */
        inputId?: string;
        /** Form control. */
        children: Snippet<[{ id: string; describedBy: string | undefined; invalid: boolean }]>;
    } & Omit<
        SvelteHTMLElements["div"],
        | "label"
        | "description"
        | "error"
        | "errorPrefix"
        | "errorPosition"
        | "describedBy"
        | "required"
        | "requiredText"
        | "optionalText"
        | "as"
        | "inputId"
        | "children"
    > = $props();

    const uid = $props.id();
    const generatedId = `field-${uid}`;
    let fieldId = $derived(inputId ?? generatedId);
    let descId = $derived(`${fieldId}-desc`);
    let errorId = $derived(`${fieldId}-error`);
    let describedBy = $derived(
        descriptionIds(
            description ? descId : undefined,
            error ? errorId : undefined,
            extraDescribedBy,
            as === "fieldset" || !restProps.role ? restProps["aria-describedby"] : undefined,
        ),
    );

    // Link the description and the error to the control the label points at, merged with the consumer's own ids, and mark
    // it aria-invalid while an error is shown (tasks.md P96-T46). A fieldset is described itself, above.
    let root = $state<HTMLElement>();
    const memory = newFieldLinkMemory();
    $effect(() => {
        if (!root || as === "fieldset") return;
        return attachFieldLink(root, { id: fieldId, describedBy, invalid: Boolean(error) }, memory);
    });
</script>

{#snippet errorText()}
    <p
        class="field-error"
        id={errorId}
    >
        {#if errorPrefix}<span class="field-error-prefix">{errorPrefix}</span>{" "}{/if}{error}
    </p>
{/snippet}

{#snippet labelText()}{label}{#if required && requiredText}{" "}<span class="field-required"
            >{requiredText}</span
        >{:else if !required && optionalText}{" "}<span class="field-optional">{optionalText}</span
        >{/if}{/snippet}

<svelte:element
    this={as}
    bind:this={root}
    class={["field", className]}
    data-required={required || undefined}
    data-invalid={error ? "" : undefined}
    {...restProps}
    aria-describedby={as === "fieldset"
        ? describedBy
        : restProps.role
          ? restProps["aria-describedby"]
          : undefined}
>
    {#if as === "fieldset"}
        <legend class="field-label">{@render labelText()}</legend>
    {:else}
        <label
            class="field-label"
            for={fieldId}>{@render labelText()}</label
        >
    {/if}
    {#if description}
        <p
            class="field-description"
            id={descId}
        >
            {description}
        </p>
    {/if}
    {#if error && errorPosition === "before"}
        {@render errorText()}
    {/if}
    {@render children?.({
        id: fieldId,
        describedBy: as === "fieldset" ? undefined : describedBy,
        invalid: Boolean(error),
    })}
    {#if error && errorPosition !== "before"}
        {@render errorText()}
    {/if}
</svelte:element>
