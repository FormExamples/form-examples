<script lang="ts">
    // NestList component
    //
    // One level of a NestNav. NestNav hides the levels that are not open.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { nestLevel } from "../NestNav/level";
    const trackLevel = nestLevel();

    let {
        class: className = "",
        label = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name of this level. */
        label?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["ol"], "class" | "label" | "children"> = $props();
</script>

<!-- NestList.svelte -->
<ol
    class={["nest-list", className]}
    aria-label={label}
    {...restProps}
    use:trackLevel={restProps.id}
>
    {@render children?.()}
</ol>
