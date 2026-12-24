<script lang="ts">
    // BannerBox component
    //
    // A headless layout component designed to be placed inside a Banner component.
    // Renders a <div> that the consumer styles with flexbox horizontal layout
    // (display: flex; flex-direction: row) to arrange banner content items side by
    // side, such as a message and action buttons.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, optional. Accessible name via aria-label.
    //   children — Snippet, required. The banner box content.
    //   ...restProps — additional HTML attributes spread onto the <div>.
    //
    // Syntax:
    //   <BannerBox>content</BannerBox>
    //
    // Examples:
    //   <Banner>
    //     <BannerBox>
    //       <span>Important announcement</span>
    //       <button>Learn more</button>
    //     </BannerBox>
    //   </Banner>
    //
    // Keyboard:
    //   - None (passive layout element)
    //
    // Accessibility:
    //   - No additional ARIA required; parent Banner provides landmark and aria-live
    //   - Optional aria-label via label prop
    //
    // Internationalization:
    //   - All text comes through children; no hardcoded strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Consumer applies display: flex; flex-direction: row; to .banner-box
    //
    // References:
    //   - CSS Flexbox: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout

    import { resolveLabel } from "../Label/resolve-label";
    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();
    const accessibleLabel = $derived(resolveLabel(label, restProps["aria-label"]));
    const named = $derived(accessibleLabel || restProps["aria-labelledby"]?.trim());
</script>

<!-- BannerBox.svelte -->
<div
    class={["banner-box", className]}
    role={named ? "group" : undefined}
    {...restProps}
    aria-label={accessibleLabel}
>
    {@render children?.()}
</div>
