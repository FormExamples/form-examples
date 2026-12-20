<script lang="ts">
    // StepListItem component
    //
    // One step in a step list with a status of waiting, in-progress, finished,
    // or error. Renders a semantic <li> with data-status, and data-current
    // when active. Both are for CSS: say the state in the content yourself.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   status — "waiting" | "in-progress" | "finished" | "error",
    //            default "waiting". Renders as data-status.
    //   current — boolean, default false. When true, renders data-current.
    //   label — string, optional. aria-label override.
    //   children — Snippet, required. Step content (typically title and description).
    //   ...restProps — additional HTML attributes spread onto the <li>.
    //
    // Syntax:
    //   <StepListItem status="in-progress" current>
    //       <span aria-current="step">Shipping</span>
    //   </StepListItem>
    //
    // Accessibility:
    //   - data-current when current=true, a CSS hook a screen reader never hears: put aria-current="step" on the content,
    //     and say finished or failed in words.
    //   - aria-label optional override.
    //
    // Internationalization:
    //   - All text via children and label prop.
    //
    // Claude rules:
    //   - Headless: no styles.
    //
    // References:
    //   - Ant Design Steps: https://ant.design/components/steps

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    type Status = "waiting" | "in-progress" | "finished" | "error";

    let {
        class: className = "",
        status = "waiting",
        current = false,
        label = undefined,
        children,
        ...restProps
    }: {
        /** CSS class appended to the base class */
        class?: string;
        /** Step status */
        status?: Status;
        /** Whether this is the current step */
        current?: boolean;
        /** Accessible label override */
        label?: string;
        /** Step content */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["li"],
        "class" | "status" | "current" | "label" | "children"
    > = $props();
</script>

<!-- StepListItem.svelte -->
<li
    class={["step-list-item", className]}
    data-status={status}
    data-current={current ? "" : undefined}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</li>
