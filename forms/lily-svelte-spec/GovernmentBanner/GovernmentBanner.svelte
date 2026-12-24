<script lang="ts">
    // GovernmentBanner component
    //
    // A headless `<aside>` identifying a website as belonging to a government.
    // Includes an expandable details panel toggled by a button. Inspired by
    // the USWDS Banner pattern. The banner is a complementary landmark and
    // exposes `aria-expanded` plus `aria-controls` on the toggle, with a
    // stable id wiring the button to the panel.
    //
    // Props:
    //   class — string, optional. CSS class appended to the base class.
    //   label — string, REQUIRED. aria-label naming the banner.
    //   headerText — string, REQUIRED. Top headline text.
    //   expandLabel — string, REQUIRED. Toggle button text.
    //   expanded — boolean, default false. Whether the panel is open.
    //   ontoggle — (next: boolean) => void, optional. Toggle handler.
    //   panelId — string, optional. Stable id for the panel; from `$props.id()` otherwise, so the server and the browser agree.
    //   children — Snippet, optional. Details panel content.
    //   ...restProps — additional HTML attributes spread onto the <aside>.
    //
    // Syntax:
    //   <GovernmentBanner
    //     label="Official government website"
    //     headerText="An official website of the United States government"
    //     expandLabel="Here's how you know"
    //   >…</GovernmentBanner>
    //
    // Accessibility:
    //   - <aside> is a complementary landmark
    //   - Toggle button uses aria-expanded and aria-controls
    //   - Panel is hidden with the boolean `hidden` attribute when collapsed
    //
    // Internationalization:
    //   - All text is consumer-supplied via props
    //
    // Claude rules:
    //   - Headless: no styles
    //   - label, headerText, expandLabel are REQUIRED
    //   - Stable panel id is generated when not supplied

    import { disclosureActivation } from "../Details/disclosure";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    const uid = $props.id();
    let {
        class: className = "",
        label,
        headerText,
        expandLabel,
        expanded = $bindable(false),
        ontoggle = undefined,
        panelId,
        children = undefined,
        ...restProps
    }: {
        /** Optional CSS class appended to the base class */
        class?: string;
        /** Accessible label naming the banner (REQUIRED) */
        label: string;
        /** Top headline text (REQUIRED) */
        headerText: string;
        /** Toggle button text (REQUIRED) */
        expandLabel: string;
        /** Whether the panel is expanded; bindable, and toggled by the button */
        expanded?: boolean;
        /** Toggle handler invoked with the next expanded state */
        ontoggle?: (next: boolean) => void;
        /** Stable id for the details panel */
        panelId?: string;
        /** Optional details panel content */
        children?: Snippet;
    } & Omit<
        SvelteHTMLElements["aside"],
        | "class"
        | "label"
        | "headerText"
        | "expandLabel"
        | "expanded"
        | "ontoggle"
        | "panelId"
        | "children"
    > = $props();

    const detailsId = $derived(panelId?.trim() || `government-banner-panel-${uid}`);

    // The banner opens itself, like a native disclosure (tasks.md P54-T1); bind:expanded or ontoggle to follow it.
    function handleToggle() {
        expanded = !expanded;
        ontoggle?.(expanded);
    }
</script>

<!-- GovernmentBanner.svelte -->
<aside
    class={["government-banner", className]}
    aria-label={label}
    {...restProps}
>
    <header class="government-banner-header">
        <span class="government-banner-headline">{headerText}</span>
        <button
            type="button"
            class="government-banner-toggle"
            aria-expanded={expanded}
            aria-controls={detailsId}
            {...disclosureActivation(restProps["aria-disabled"])}
            onclick={handleToggle}
        >
            {expandLabel}
        </button>
    </header>
    <div
        class="government-banner-details"
        id={detailsId}
        hidden={!expanded}
    >
        {#if children}
            {@render children()}
        {/if}
    </div>
</aside>
