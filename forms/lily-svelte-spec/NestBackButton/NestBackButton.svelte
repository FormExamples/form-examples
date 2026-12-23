<script lang="ts">
    // NestBackButton component
    //
    // Goes one level up, and returns focus to the button that opened the level. Hidden in the top level.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label = undefined,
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
>
    {@render children?.()}
</button>
