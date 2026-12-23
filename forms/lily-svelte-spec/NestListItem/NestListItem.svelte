<script lang="ts">
    // NestListItem component
    //
    // One row of a NestList: a link, a NestBackButton, or a NestButton followed by the NestList it opens.

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        value = undefined,
        children,
        ...restProps
    }: {
        class?: string;
        /** The row's name in NestNav's path; a name is generated without one. */
        value?: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["li"], "class" | "value" | "children"> = $props();
</script>

<!-- NestListItem.svelte -->
<li
    class={["nest-list-item", className]}
    data-value={value}
    {...restProps}
>
    {@render children?.()}
</li>
