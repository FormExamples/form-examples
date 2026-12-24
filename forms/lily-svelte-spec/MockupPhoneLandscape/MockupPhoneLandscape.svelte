<script lang="ts">
    // MockupPhoneLandscape component
    //
    // A device frame that looks like a mobile phone in landscape orientation. Renders a <div role="img">
    // with the `mockup-phone-landscape` hook, named by a required label.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. The text alternative, rendered as aria-label.
    //   children — Snippet, optional. The framed content.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <MockupPhoneLandscape label="…">…</MockupPhoneLandscape>
    //
    // Examples:
    //   <MockupPhoneLandscape label="The dashboard on a phone"><img src="screen.png" alt="" /></MockupPhoneLandscape>
    //
    // Keyboard:
    //   - None. This is a static preview.
    //
    // Accessibility:
    //   - role="img" makes the whole frame one image whose name is `label`; its descendants are presentational, so interactive content inside is not reachable by assistive technology
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Use for pictures of a device, not for live interactive content
    //
    // References:
    //   - WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img

    import type { SvelteHTMLElements } from "svelte/elements";
    import { resolveLabel } from "../Label/resolve-label";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        label: string;
        children?: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();
</script>

<!-- MockupPhoneLandscape.svelte -->
<div
    class={["mockup-phone-landscape", className]}
    role="img"
    {...restProps}
    aria-label={resolveLabel(label, restProps["aria-label"])}
>
    {@render children?.()}
</div>
