<script lang="ts">
    // ValidationList component
    //
    // A headless `<ul>` that hosts a live-feedback list of validation rules.
    // Each child is typically a `ValidationListItem`. The list applies a
    // REQUIRED `aria-label` and `aria-live={live}` so that text changes
    // on its descendants are announced unobtrusively by screen readers.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label naming the field/list.
    //   children — Snippet, required. Validation list items.
    //   ...restProps — additional HTML attributes spread onto the <ul>.
    //
    // Syntax:
    //   <ValidationList label="Password requirements">…</ValidationList>
    //
    // Accessibility:
    //   - <ul> conveys list semantics
    //   - aria-label names the list
    //   - aria-live={live} covers changes to the text of the rules
    //
    // Internationalization:
    //   - label is consumer-supplied
    //
    // Claude rules:
    //   - Headless: no styles
    //   - label is REQUIRED
    //   - aria-live={live} is the headless contract

    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        live = "polite",
        atomic = undefined,
        label,
        children,
        ...restProps
    }: {
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Optional CSS class appended to the base class */
        class?: string;
        /** Accessible label naming the list (REQUIRED) */
        label: string;
        /** Validation list item children */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["ul"],
        "live" | "atomic" | "class" | "label" | "children"
    > = $props();
</script>

<!-- ValidationList.svelte -->
<ul
    class={["validation-list", className]}
    aria-live={live}
    aria-atomic={atomic === undefined ? undefined : atomic ? "true" : "false"}
    {...restProps}
    aria-label={resolveLabel(label, restProps["aria-label"])}
>
    {@render children?.()}
</ul>
