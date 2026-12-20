<script lang="ts">
    // NestNav component
    //
    // A navigation that shows one level of a hierarchy at a time, with a way back. The levels are NestList elements,
    // each nested inside the NestListItem whose NestButton opens it. The behaviour (which rows are hidden,
    // aria-expanded, focus) is the shared controller in ../nest-nav.ts, which works on the DOM, so every catalog
    // behaves alike. No Escape, history or routing: inside a modal Drawer, Escape closes the drawer.
    //
    // Props:
    //   class       — string, optional. CSS class name.
    //   label       — string, required. Accessible name of the navigation.
    //   path        — string[], default [], bindable. The open rows' values, top level first.
    //   children    — Snippet, required. The top-level NestList.
    //   ...restProps — spread onto the <nav>.
    //
    // Keyboard: Tab / Shift+Tab through the level shown; Enter / Space on the buttons (native).

    import type { SvelteHTMLElements } from "svelte/elements";
    import { setContext, type Snippet } from "svelte";
    import { refreshNest } from "./level";
    import { warnMissingName } from "../dev-warning";
    import { nestController, type NestController } from "../nest-nav";

    let {
        class: className = "",
        label,
        path = $bindable([]),
        children,
        ...restProps
    }: {
        class?: string;
        /** Accessible name of the navigation. */
        label: string;
        /** The values of the open rows, top level first. Bindable. */
        path?: string[];
        /** The top-level NestList. */
        children: Snippet;
    } & Omit<SvelteHTMLElements["nav"], "class" | "label" | "path" | "children"> = $props();

    let nav: HTMLElement;
    let controller: NestController;
    setContext(refreshNest, () => controller?.update([...path]));

    $effect(() =>
        warnMissingName("NestNav", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );
    $effect(() => {
        controller = nestController(nav, { onChange: (next) => (path = next) });
        return () => controller.destroy();
    });
    // After the effect above, which makes the controller.
    $effect(() => controller.update([...path]));
</script>

<!-- NestNav.svelte -->
<nav
    bind:this={nav}
    class={["nest-nav", className]}
    aria-label={label}
    {...restProps}
>
    {@render children?.()}
</nav>
