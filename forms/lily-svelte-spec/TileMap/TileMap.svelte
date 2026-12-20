<script lang="ts">
    // TileMap component
    //
    // A tile cartogram: a grid of equal tiles standing for regions. Headless arrow-key navigation between
    // the `[data-tile]` descendants, Enter or Space dispatches a bubbling `tile-activate` event on the
    // focused tile, and Escape blurs it. The tiles themselves are the consumer's elements.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   label — string, required. Accessible name. Rendered as aria-label.
    //   children — Snippet, required. The content. Elements marked with a data-tile attribute are the navigable tiles.
    //   ...restProps — additional HTML attributes spread onto the root <div>.
    //
    // Syntax:
    //   <TileMap label="…"><button data-tile>…</button>…</TileMap>
    //
    // Examples:
    //   <TileMap label="Regions of the country"><button data-tile>North</button><button data-tile>South</button></TileMap>
    //
    // Keyboard:
    //   - ArrowRight / ArrowLeft: next / previous tile in document order, clamped at the ends
    //   - ArrowDown / ArrowUp: the nearest tile in the row below / above, by vertical distance then horizontal centre
    //   - Enter or Space: dispatches a bubbling `tile-activate` CustomEvent on the focused tile
    //   - Escape: removes focus from the tile
    //   - Tiles need tabindex (for example a <button>) to receive focus
    //
    // Accessibility:
    //   - role="group" with aria-roledescription="tile map" and aria-label from `label`
    //   - role="group", not "img": an img hides its descendants, and the tiles are real, focusable places. Name each tile with its place and value (text or aria-label), so the map reads without the drawing (tasks.md P80-T9)
    //   - Do not use colour alone to show a tile's value (WCAG 1.4.1)
    //
    // Internationalization:
    //   - No hardcoded user-facing strings
    //
    // Claude rules:
    //   - Headless: no CSS, no styles -- consumer provides all styling
    //   - Keys are physical (ArrowRight is next in document order), not mirrored for right-to-left
    //
    // References:
    //   - Reuters Graphics TileMap (the inspiration): https://github.com/reuters-graphics/graphics-components
    //   - WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group

    import type { SvelteHTMLElements } from "svelte/elements";
    import { warnMissingName } from "../dev-warning";
    import type { Snippet } from "svelte";

    let {
        class: className = "",
        label,
        children,
        ...restProps
    }: {
        label: string;
        children: Snippet;
    } & Omit<SvelteHTMLElements["div"], "label" | "children"> = $props();

    $effect(() =>
        warnMissingName("TileMap", label, restProps["aria-label"], restProps["aria-labelledby"]),
    );

    const keys = ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Enter", " ", "Escape"];

    // Choose the adjacent row first, then the nearest horizontal centre.
    // Measuring each candidate once avoids sorting the whole map on every key.
    function verticalTile(tiles: HTMLElement[], current: HTMLElement, down: boolean) {
        const rect = current.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        let nearest: HTMLElement | undefined;
        let row = Infinity;
        let distance = Infinity;
        for (const tile of tiles) {
            if (tile === current) continue;
            const bounds = tile.getBoundingClientRect();
            const dy = down ? bounds.top - rect.top : rect.top - bounds.top;
            if (dy <= 0 || dy > row) continue;
            const dx = Math.abs(bounds.left + bounds.width / 2 - x);
            if (dy < row || dx < distance) {
                nearest = tile;
                row = dy;
                distance = dx;
            }
        }
        return nearest;
    }

    function onkeydown(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
        restProps.onkeydown?.(event);
        if (
            event.defaultPrevented ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.isComposing ||
            event.keyCode === 229 ||
            !keys.includes(event.key)
        )
            return;

        const root = event.currentTarget;
        // A map may contain filters or even another map. Leave their keys alone.
        const target = event.target as Element;
        if (
            target !== root &&
            (!target.matches("[data-tile]") || target.closest(".tile-map") !== root)
        )
            return;
        const tiles = Array.from(root.querySelectorAll<HTMLElement>("[data-tile]")).filter(
            (tile) =>
                tile.closest(".tile-map") === root &&
                !tile.matches(':disabled, [aria-disabled="true"]') &&
                !tile.closest('[hidden], [inert], [aria-hidden="true"]'),
        );
        if (!tiles.length) return;
        const focused = (root.getRootNode() as Document | ShadowRoot).activeElement;
        const idx = tiles.findIndex((tile) => tile === focused);
        if (idx < 0) {
            if (target === root && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
                event.preventDefault();
                tiles[0].focus();
            }
            return;
        }
        const current = tiles[idx];
        event.preventDefault();
        switch (event.key) {
            case "ArrowRight":
                tiles[idx + 1]?.focus();
                break;
            case "ArrowLeft":
                tiles[idx - 1]?.focus();
                break;
            case "ArrowDown":
            case "ArrowUp":
                verticalTile(tiles, current, event.key === "ArrowDown")?.focus();
                break;
            case "Enter":
            case " ":
                if (!event.repeat)
                    current.dispatchEvent(new CustomEvent("tile-activate", { bubbles: true }));
                break;
            case "Escape":
                current.blur();
                break;
        }
    }
</script>

<!-- TileMap.svelte -->
<div
    class={["tile-map", className]}
    role="group"
    aria-label={label}
    aria-roledescription="tile map"
    {...restProps}
    {onkeydown}
>
    {@render children?.()}
</div>
