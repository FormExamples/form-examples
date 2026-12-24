<script lang="ts">
    // Expander component
    //
    // An expander that shows or hides additional content with a toggle button.
    // Similar to native <details>/<summary> but uses a <button> trigger with
    // aria-expanded and aria-controls for full control over behavior. Useful for
    // FAQ sections, collapsible panels, settings groups, and progressive disclosure.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Button text and accessible name for both the button and content region.
    //   expanded — boolean, default false. Whether the content is visible; bindable.
    //   children — Snippet, required. Expandable content rendered when expanded is true.
    //   ...restProps — additional HTML attributes spread onto the outer <div> wrapper.
    //
    // Syntax:
    //   <Expander label="Show details" bind:expanded>Content</Expander>
    //
    // Examples:
    //   <!-- Basic expander -->
    //   <Expander label="Show details" bind:expanded>
    //     <p>Details here...</p>
    //   </Expander>
    //
    //   <!-- Advanced settings panel -->
    //   <Expander label="Advanced settings" bind:expanded={showAdvanced}>
    //     <form>...</form>
    //   </Expander>
    //
    // Keyboard:
    //   - Enter: toggles the expander open/closed (native button behavior)
    //   - Space: toggles the expander open/closed (native button behavior)
    //   - Tab: moves focus to/from the toggle button
    //
    // Accessibility:
    //   - aria-expanded on the button indicates whether content is visible
    //   - aria-controls references the ID of the expandable content region
    //   - role="region" on the content container identifies the expandable area
    //   - aria-label on the content region provides an accessible name
    //
    // Internationalization:
    //   - The label prop accepts any string; consumers provide localized text
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Generates unique contentId via $props.id() for aria-controls/id link
    //   - Content removed from DOM when collapsed (not just hidden)
    //   - Uses $bindable() on expanded for two-way state binding
    //
    // References:
    //   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

    import { disclosureActivation } from "../Details/disclosure";
    import type { SvelteHTMLElements } from "svelte/elements";
    import { firstFocusable } from "../Dialog/focus.js";
    import { warnMissingName } from "../dev-warning";
    import { untrack, type Snippet } from "svelte";

    let {
        class: className = "",
        label,
        expanded = $bindable(false),
        focusOnOpen = false,
        trigger = undefined,
        actions = undefined,
        region = true,
        children,
        ...restProps
    }: {
        /** Button label / accessible name. */
        label: string;
        /** Whether the content is expanded. Bindable. */
        expanded?: boolean;
        /** On opening, move focus to the first control in the region (tasks.md P85-T7). */
        focusOnOpen?: boolean;
        /**
         * The button's content in place of `label`: a translated summary, a count, a decorative chevron. Phrasing
         * content only, no controls; its text is the button's name (tasks.md P85-T7, the Roadmaps editing field).
         */
        trigger?: Snippet;
        /**
         * Controls beside the button, never inside it (a button cannot hold a control): `.expander-actions`, after the
         * button and before the region (tasks.md P85-T7).
         */
        actions?: Snippet;
        /**
         * Whether the content is a labelled role="region" (default). Set false when the content names itself, such as a
         * fieldset with a legend, so the same name is not announced twice (the Roadmaps audit, 2026-12-16).
         */
        region?: boolean;
        /** Expandable content. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["div"],
        "label" | "expanded" | "focusOnOpen" | "trigger" | "actions" | "region" | "children"
    > = $props();

    $effect(() =>
        warnMissingName("Expander", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    const uid = $props.id();
    const contentId = `expander-${uid}`;

    // Focus (tasks.md P85-T7, finding 9). Closing unmounts the region, so focus inside it would fall to the body: it
    // returns to the trigger instead. With focusOnOpen, opening moves focus to the region's first control. The first
    // render never moves focus.
    let triggerButton: HTMLButtonElement | undefined = $state();
    let regionElement: HTMLDivElement | undefined = $state();
    let returnFocus = false;
    let wasExpanded = untrack(() => expanded);
    $effect.pre(() => {
        if (!expanded && regionElement) {
            const root = regionElement.getRootNode() as Document | ShadowRoot;
            returnFocus = regionElement.contains(root.activeElement);
        }
    });
    $effect(() => {
        const opened = expanded && !wasExpanded;
        wasExpanded = expanded;
        if (opened && focusOnOpen && regionElement) firstFocusable(regionElement, false)?.focus();
        if (!expanded && returnFocus) {
            returnFocus = false;
            triggerButton?.focus();
        }
    });
</script>

<div
    class={["expander", className]}
    {...restProps}
>
    <button
        type="button"
        class="expander-trigger"
        aria-expanded={expanded}
        aria-controls={expanded ? contentId : undefined}
        bind:this={triggerButton}
        {...disclosureActivation(restProps["aria-disabled"])}
        onclick={(event) => {
            if (!event.defaultPrevented) expanded = !expanded;
        }}
    >
        {#if trigger}{@render trigger()}{:else}{label}{/if}
    </button>
    {#if actions}
        <div class="expander-actions">{@render actions()}</div>
    {/if}
    {#if expanded}
        <div
            id={contentId}
            class="expander-content"
            bind:this={regionElement}
            role={region ? "region" : undefined}
            aria-label={region ? label : undefined}
        >
            {@render children?.()}
        </div>
    {/if}
</div>
