<script lang="ts">
    // NestButton component
    // Listen at the button so the consumer can cancel before the native NestNav listener.
    //
    // Opens the NestList in its row. NestNav sets aria-expanded and aria-controls.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { on } from "svelte/events";
    import { buttonActivation } from "../Button/disabled-activation";

    let {
        class: className = "",
        onclick,
        children,
        ...restProps
    }: {
        class?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["button"], "class" | "children"> = $props();
</script>

<!-- NestButton.svelte -->
<button
    type="button"
    class={["nest-button", className]}
    {...restProps}
    {...buttonActivation(restProps, restProps.disabled)}
    {@attach (button) => (onclick ? on(button, "click", onclick) : undefined)}
>
    {@render children?.()}
</button>
