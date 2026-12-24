<script lang="ts">
    // NestBackButton component
    // Listen at the button so the consumer can cancel before the native NestNav listener.
    //
    // Goes one level up, and returns focus to the button that opened the level. Hidden in the top level.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { on } from "svelte/events";
    import { buttonActivation } from "../Button/disabled-activation";

    let {
        class: className = "",
        label = undefined,
        onclick,
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name, when the visible words do not say where it goes. */
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["button"], "class" | "label" | "children"> = $props();
</script>

<!-- NestBackButton.svelte -->
<button
    type="button"
    class={["nest-back-button", className]}
    aria-label={label}
    {...restProps}
    {...buttonActivation(restProps, restProps.disabled)}
    {@attach (button) => (onclick ? on(button, "click", onclick) : undefined)}
>
    {@render children?.()}
</button>
