<script lang="ts">
    // QuickExitLink component
    //
    // A link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see
    // their screen. Activating it calls onExit, then replaces the current history entry with href, so Back does not
    // return. With shortcut (the default), Shift pressed on its own three times leaves from anywhere on the page.
    //
    // Props:
    //   href     — string, required. The safe page. No default.
    //   label    — string, optional. aria-label when the text is not enough.
    //   shortcut — boolean, default true. Shift three times leaves.
    //   onExit   — () => void, optional. Called just before leaving.
    //   children — Snippet, required. The visible text.
    //
    // Syntax:
    //   <QuickExitLink href="https://www.example.org/weather">Exit this page</QuickExitLink>
    //
    // References:
    //   - GOV.UK Design System, "Exit this page"
    //   - shared/quick-exit.ts

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";

    import { quickExit, watchShiftShortcut } from "../quick-exit";

    let {
        class: className = "",
        href,
        label = undefined,
        shortcut = true,
        onExit = undefined,
        children,
        ...restProps
    }: {
        /** The safe page to leave for. */
        href: string;
        /** aria-label when the visible text alone is not enough. */
        label?: string;
        /** Leave when Shift is pressed on its own three times in a row. */
        shortcut?: boolean;
        /** Called just before leaving. */
        onExit?: () => void;
        /** The visible text. */
        children: Snippet;
    } & Omit<
        SvelteHTMLElements["a"],
        "href" | "label" | "shortcut" | "onExit" | "children"
    > = $props();

    function leave(): void {
        quickExit(href, onExit);
    }

    $effect(() => {
        if (!shortcut) return;
        const watched = watchShiftShortcut(document, leave);
        return () => watched.destroy();
    });
</script>

<!-- QuickExitLink.svelte -->
<a
    class={["quick-exit-link", className]}
    {href}
    rel="nofollow noreferrer"
    aria-label={label}
    {...restProps}
    onclick={(event) => {
        event.preventDefault();
        leave();
    }}
>
    {@render children?.()}
</a>
