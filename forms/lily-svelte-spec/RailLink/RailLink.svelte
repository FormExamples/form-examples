<script lang="ts">
    // RailLink component
    //
    // One native link in a rail-nav, the same element expanded and compact, so opening in a new tab and every other
    // link behaviour stay the browser's. The theme hides the label visually when the rail is compact; it stays the
    // link's accessible name, and shows beside the icon on hover and keyboard focus.
    //
    // Keyboard:
    //   - Tab: focus the link
    //   - Enter: follow it
    //   - Escape: hide the revealed label
    //
    // Claude rules:
    //   - Headless: no styles
    //   - Routing and which link is current are the consumer's

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    import { warnMissingName } from "../dev-warning";
    import { revealWhenCompact } from "../tooltip-trigger.js";

    let {
        class: className = "",
        href,
        label,
        initials = undefined,
        current = false,
        icon = undefined,
        ...restProps
    }: {
        /** Where the link goes. */
        href: string;
        /** The destination's full name. */
        label: string;
        /** Short text shown as the icon when there is no icon. Decorative. */
        initials?: string;
        /** This is the current page. */
        current?: boolean;
        /** Icon. Decorative. */
        icon?: Snippet;
    } & Omit<
        SvelteHTMLElements["a"],
        "href" | "label" | "initials" | "current" | "icon"
    > = $props();

    const linkLabel = $derived(label?.trim() ? label : restProps["aria-label"]);
    $effect(() =>
        warnMissingName("RailLink", linkLabel?.trim(), restProps["aria-labelledby"]?.trim()),
    );

    let link = $state<HTMLAnchorElement>();
    let tip = $state<HTMLDivElement>();
    $effect(() => {
        if (!link || !tip) return;
        const wired = revealWhenCompact(link, tip);
        return () => wired.destroy();
    });
</script>

<!-- RailLink.svelte -->
<a
    bind:this={link}
    class={["rail-link", className]}
    {href}
    aria-current={current ? "page" : undefined}
    {...restProps}
>
    <span
        class="rail-link-icon"
        aria-hidden="true"
    >
        {#if icon}{@render icon()}{:else}{initials}{/if}
    </span>
    <span class="rail-link-label">{linkLabel}</span>
</a>
{#if linkLabel?.trim()}
    <div
        bind:this={tip}
        class="tooltip rail-link-tooltip"
        popover="manual"
        aria-hidden="true"
    >
        {linkLabel}
    </div>
{/if}
