<script lang="ts">
    // NestButton component
    //
    // Opens the NestList in its row. NestNav sets aria-expanded and aria-controls.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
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
>
    {@render children?.()}
</button>
