<script lang="ts">
    // CalendarRangePicker component
    //
    // A headless container for calendar-based date range selection. Renders a <div>
    // with role="group" naming the controls the consumer
    // puts inside it. Used in booking systems, travel planners, analytics dashboards,
    // and reporting tools where users define start and end dates.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name describing the picker purpose.
    //   children — Snippet, required. Calendar grid content including date cells and navigation controls.
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <CalendarRangePicker label="Select dates">
    //     <!-- calendar grid -->
    //   </CalendarRangePicker>
    //
    // Examples:
    //   <!-- Travel date range picker -->
    //   <CalendarRangePicker label="Select travel dates">
    //     <CalendarTable label="January 2025">
    //       <!-- date cells with range highlighting -->
    //     </CalendarTable>
    //   </CalendarRangePicker>
    //
    // Keyboard:
    //   None built-in — the consumer should implement date cell navigation (arrow keys),
    //   selection (Enter/Space), and range extension (Shift+click) as appropriate.
    //
    // Accessibility:
    //   - role="group" groups the calendar controls under aria-label
    //   - aria-label provides an accessible name for the calendar range picker
    //
    // Internationalization:
    //   - Label text comes through the label prop; no hardcoded strings
    //   - All date content and navigation is provided by the consumer
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Consumer provides all selection logic, range highlighting, and navigation
    //   - role="group" leaves screen reader reading keys working
    //
    // References:
    //   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
    //   - WAI-ARIA Grid Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/grid/

    import type { SvelteHTMLElements } from "svelte/elements";
    import { resolveLabel } from "../Label/resolve-label";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        /** The group's name; optional when aria-labelledby names it, and an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();
</script>

<!-- CalendarRangePicker.svelte -->
<div
    class={["calendar-range-picker", className]}
    role="group"
    {...restProps}
    aria-label={resolveLabel(label, restProps["aria-label"])}
>
    {@render children?.()}
</div>
